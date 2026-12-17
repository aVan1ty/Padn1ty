"""Profile & automatic hardware backup management (JSON)."""

from __future__ import annotations

import json
import os
import re
import tempfile
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path

from . import protocol as p
from .settings import get_app_data_dir

PROFILES_DIR = get_app_data_dir() / "profiles"
BACKUPS_DIR = get_app_data_dir() / "backups"
MAX_PROFILE_BYTES = 1_048_576  # 1 MB
WINDOWS_RESERVED = {
    "CON", "PRN", "AUX", "NUL",
    *(f"COM{i}" for i in range(1, 10)),
    *(f"LPT{i}" for i in range(1, 10)),
}


def _sanitize_name(name: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "_", name.strip()).strip("_")
    if not cleaned or cleaned.upper() in WINDOWS_RESERVED:
        return "profile"
    return cleaned[:64]


def _atomic_write_text(target: Path, text: str) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=str(target.parent), suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text)
        os.replace(tmp_name, target)
    except BaseException:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def sanitize_mac(address: str) -> str:
    return re.sub(r"[^0-9A-Fa-f]", "", address or "unknown").upper() or "UNKNOWN"


def _curve_to_dict(c: p.Curve) -> dict:
    return {
        "inner_deadzone": c.inner_deadzone,
        "outer_raw": c.outer_raw,
        "outer_deadzone_pct": c.outer_deadzone,
        "point1": [c.point1[0], c.point1[1]],
        "point2": [c.point2[0], c.point2[1]],
        "flags": c.flags,
    }


def _curve_from_dict(data: dict, max_progress: int) -> p.Curve:
    inner = int(data["inner_deadzone"])
    if "outer_raw" in data:
        outer_raw = int(data["outer_raw"])
    else:
        outer_raw = max_progress - int(data["outer_deadzone_pct"])
    c = p.Curve(
        inner_deadzone=inner,
        outer_raw=outer_raw,
        point1=(int(data["point1"][0]), int(data["point1"][1])),
        point2=(int(data["point2"][0]), int(data["point2"][1])),
        flags=int(data.get("flags", 0)),
        max_progress=max_progress,
    )
    c.validate()
    return c


@dataclass
class ControllerProfile:
    profile_name: str
    description: str = ""
    device: dict = field(default_factory=dict)
    sticks: list[p.Curve] | None = None
    triggers: list[p.Curve] | None = None
    motor_left_pct: int | None = None
    motor_right_pct: int | None = None
    shutdown_minutes: int | None = None
    has_motor: bool = False
    remappings: dict[int, int] | None = None
    macros: dict[int, dict] | None = None  # slot(1..N) -> {"sequence": str, "loop_ms": int}

    def to_dict(self) -> dict:
        out: dict = {
            "profile_name": self.profile_name,
            "description": self.description,
            "device": self.device,
        }
        if self.sticks and len(self.sticks) == 2:
            out["sticks"] = {
                "left": _curve_to_dict(self.sticks[0]),
                "right": _curve_to_dict(self.sticks[1]),
            }
        if self.triggers and len(self.triggers) == 2:
            out["triggers"] = {
                "left": _curve_to_dict(self.triggers[0]),
                "right": _curve_to_dict(self.triggers[1]),
            }
        if self.has_motor:
            left_raw = round((self.motor_left_pct or 0) * 255 / 100)
            right_raw = round((self.motor_right_pct or 0) * 255 / 100)
            out["motor"] = {
                "left_raw": left_raw,
                "right_raw": right_raw,
                "left_pct": self.motor_left_pct or 0,
                "right_pct": self.motor_right_pct or 0,
                "shutdown_minutes": self.shutdown_minutes,
            }
        if self.remappings is not None:
            out["remappings"] = {str(k): int(v) for k, v in self.remappings.items()}
        if self.macros is not None:
            out["macros"] = {str(k): v for k, v in self.macros.items()}
        return out

    @classmethod
    def from_dict(cls, raw: dict) -> "ControllerProfile":
        sticks = None
        if "sticks" in raw and isinstance(raw["sticks"], dict):
            s = raw["sticks"]
            sticks = [
                _curve_from_dict(s["left"], p.STICK_MAX_PROGRESS),
                _curve_from_dict(s["right"], p.STICK_MAX_PROGRESS),
            ]
        triggers = None
        if "triggers" in raw and isinstance(raw["triggers"], dict):
            t = raw["triggers"]
            triggers = [
                _curve_from_dict(t["left"], p.TRIGGER_MAX_PROGRESS),
                _curve_from_dict(t["right"], p.TRIGGER_MAX_PROGRESS),
            ]

        has_motor = "motor" in raw and isinstance(raw["motor"], dict)
        motor_left = None
        motor_right = None
        shutdown_min = None
        if has_motor:
            m = raw["motor"]
            if "left_pct" in m:
                motor_left = int(m["left_pct"])
            elif "left_raw" in m:
                motor_left = round(int(m["left_raw"]) * 100 / 255)
            if "right_pct" in m:
                motor_right = int(m["right_pct"])
            elif "right_raw" in m:
                motor_right = round(int(m["right_raw"]) * 100 / 255)
            shutdown_min = m.get("shutdown_minutes")
            if shutdown_min is not None:
                shutdown_min = int(shutdown_min)
                if not 1 <= shutdown_min <= 30:
                    raise ValueError("shutdown_minutes must be 1-30 or null")
            for label, value in (("motor_left_pct", motor_left), ("motor_right_pct", motor_right)):
                if value is not None and not 0 <= value <= 100:
                    raise ValueError(f"{label} must be 0-100")

        remappings = None
        if "remappings" in raw and isinstance(raw["remappings"], dict):
            remappings = {int(k): int(v) for k, v in raw["remappings"].items()}
            for src, tgt in remappings.items():
                if not 0 <= src <= 255 or not 0 <= tgt <= 255:
                    raise ValueError(f"remapping key code out of range: {src} -> {tgt}")

        macros = None
        if "macros" in raw and isinstance(raw["macros"], dict):
            macros = {}
            for k, v in raw["macros"].items():
                slot = int(k)
                if not 1 <= slot <= 8 or not isinstance(v, dict):
                    raise ValueError(f"invalid macro slot: {k!r}")
                loop_ms = int(v.get("loop_ms", 0))
                if loop_ms < 0:
                    raise ValueError("macro loop_ms cannot be negative")
                macros[slot] = {"sequence": str(v.get("sequence", "")), "loop_ms": loop_ms}

        return cls(
            profile_name=str(raw.get("profile_name", "Unnamed Profile")),
            description=str(raw.get("description", "")),
            device=dict(raw["device"]) if isinstance(raw.get("device"), dict) else {},
            sticks=sticks,
            triggers=triggers,
            motor_left_pct=motor_left,
            motor_right_pct=motor_right,
            shutdown_minutes=shutdown_min,
            has_motor=has_motor,
            remappings=remappings,
            macros=macros,
        )


def list_profiles(directory: Path | None = None) -> list[tuple[Path, ControllerProfile]]:
    target_dir = directory or PROFILES_DIR
    target_dir.mkdir(parents=True, exist_ok=True)
    items: list[tuple[Path, ControllerProfile]] = []
    for path in sorted(target_dir.glob("*.json")):
        try:
            if path.stat().st_size > MAX_PROFILE_BYTES:
                continue
            raw = json.loads(path.read_text(encoding="utf-8"))
            items.append((path, ControllerProfile.from_dict(raw)))
        except Exception:
            continue
    return items


def save_profile(profile: ControllerProfile, directory: Path | None = None) -> Path:
    base = (directory or PROFILES_DIR).resolve()
    base.mkdir(parents=True, exist_ok=True)
    stem = _sanitize_name(profile.profile_name)
    target = (base / f"{stem}.json").resolve()
    if not target.is_relative_to(base):
        raise ValueError("Invalid profile target path")
    if target.exists():
        try:
            existing = load_profile(target)
        except Exception:
            existing = None
        if existing is not None and existing.profile_name != profile.profile_name:
            suffix = 2
            while True:
                candidate = (base / f"{stem}_{suffix}.json").resolve()
                if not candidate.exists():
                    target = candidate
                    break
                try:
                    if load_profile(candidate).profile_name == profile.profile_name:
                        target = candidate
                        break
                except Exception:
                    pass
                suffix += 1
    _atomic_write_text(target, json.dumps(profile.to_dict(), indent=2))
    return target


def export_profile_to_path(profile: ControllerProfile, target_path: Path) -> Path:
    target = target_path.resolve()
    _atomic_write_text(target, json.dumps(profile.to_dict(), indent=2))
    return target


def load_profile(path: Path) -> ControllerProfile:
    if path.stat().st_size > MAX_PROFILE_BYTES:
        raise ValueError("Profile JSON exceeds 1 MB size limit")
    raw = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(raw, dict):
        raise ValueError("Profile JSON root must be an object")
    return ControllerProfile.from_dict(raw)


def save_prewrite_backup(
    address: str,
    profile: ControllerProfile,
    directory: Path | None = None,
) -> Path:
    """Save an automatic pre-write hardware backup for a MAC address."""
    mac_dir = (directory or BACKUPS_DIR) / sanitize_mac(address)
    mac_dir.mkdir(parents=True, exist_ok=True)
    orig_path = mac_dir / "orig_snapshot.json"
    if not orig_path.exists():
        _atomic_write_text(orig_path, json.dumps(profile.to_dict(), indent=2))
        return orig_path
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    path = mac_dir / f"backup_{stamp}.json"
    _atomic_write_text(path, json.dumps(profile.to_dict(), indent=2))
    return path


def list_backups(address: str | None = None, directory: Path | None = None) -> list[tuple[Path, ControllerProfile]]:
    target_dir = directory or BACKUPS_DIR
    if not target_dir.exists():
        return []
    search_dirs = [target_dir / sanitize_mac(address)] if address else sorted(p for p in target_dir.iterdir() if p.is_dir())
    items: list[tuple[Path, ControllerProfile]] = []
    for d in search_dirs:
        if not d.exists():
            continue
        for path in sorted(d.glob("*.json"), reverse=True):
            try:
                if path.stat().st_size > MAX_PROFILE_BYTES:
                    continue
                raw = json.loads(path.read_text(encoding="utf-8"))
                items.append((path, ControllerProfile.from_dict(raw)))
            except Exception:
                continue
    return items
