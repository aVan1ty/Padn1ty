"""Persistent application settings for Padn1ty."""

from __future__ import annotations

import json
import os
import shutil
import tempfile
from dataclasses import asdict, dataclass
from pathlib import Path


def _migrate_legacy_data_dir(target: Path) -> None:
    """Copy legacy KeyLinkerStudio user data into Padn1ty once if needed."""
    if target.exists():
        return
    legacy = target.parent / "KeyLinkerStudio"
    if not legacy.is_dir():
        return
    try:
        target.mkdir(parents=True, exist_ok=True)
        for sub in ("config", "profiles", "backups"):
            src_sub = legacy / sub
            if src_sub.is_dir():
                shutil.copytree(src_sub, target / sub, dirs_exist_ok=True)
    except Exception:
        pass


def get_app_data_dir() -> Path:
    """Return the OS-appropriate per-user application data directory."""
    appdata = os.environ.get("APPDATA")
    if appdata:
        target = Path(appdata) / "Padn1ty"
    else:
        target = Path.home() / ".config" / "Padn1ty"
    _migrate_legacy_data_dir(target)
    return target


CONFIG_DIR = get_app_data_dir() / "config"
SETTINGS_FILE = CONFIG_DIR / "settings.json"


@dataclass
class AppSettings:
    theme: str = "dark"          # "dark" | "light"
    language: str = "id"         # "id" | "en"
    refresh_mode: str = "auto"   # "auto" | "60" | "120"
    config_mode: str = "simple"  # "simple" | "advance"
    last_ble_address: str = ""
    last_ble_name: str = ""
    xinput_slot: int = 0
    last_controller_type: str = ""
    minimize_to_tray: bool = True

    @classmethod
    def load(cls, path: Path | None = None) -> "AppSettings":
        target = path or SETTINGS_FILE
        if not target.exists():
            return cls()
        try:
            raw = json.loads(target.read_text(encoding="utf-8"))
            if not isinstance(raw, dict):
                return cls()
            theme = raw.get("theme", "dark")
            if theme not in ("dark", "light"):
                theme = "dark"
            language = raw.get("language", "id")
            if language not in ("id", "en"):
                language = "id"
            refresh_mode = str(raw.get("refresh_mode", "auto"))
            if refresh_mode not in ("auto", "60", "120"):
                refresh_mode = "auto"
            config_mode = str(raw.get("config_mode", "simple"))
            if config_mode not in ("simple", "advance"):
                config_mode = "simple"
            slot = int(raw.get("xinput_slot", 0))
            if not 0 <= slot <= 3:
                slot = 0
            last_controller_type = str(raw.get("last_controller_type", ""))
            if last_controller_type not in ("", "keylinker", "ds4"):
                last_controller_type = ""
            raw_tray = raw.get("minimize_to_tray", True)
            minimize_to_tray = raw_tray if isinstance(raw_tray, bool) else True
            return cls(
                theme=theme,
                language=language,
                refresh_mode=refresh_mode,
                config_mode=config_mode,
                last_ble_address=str(raw.get("last_ble_address", "")),
                last_ble_name=str(raw.get("last_ble_name", "")),
                xinput_slot=slot,
                last_controller_type=last_controller_type,
                minimize_to_tray=minimize_to_tray,
            )
        except Exception:
            return cls()

    def update(self, patch: dict[str, object]) -> None:
        if not isinstance(patch, dict):
            return
        if patch.get("theme") in ("dark", "light"):
            self.theme = str(patch["theme"])
        if patch.get("language") in ("id", "en"):
            self.language = str(patch["language"])
        if str(patch.get("refresh_mode", "")) in ("auto", "60", "120"):
            self.refresh_mode = str(patch["refresh_mode"])
        if patch.get("config_mode") in ("simple", "advance"):
            self.config_mode = str(patch["config_mode"])
        if "last_ble_address" in patch:
            self.last_ble_address = str(patch["last_ble_address"]).upper()
        if "last_ble_name" in patch:
            self.last_ble_name = str(patch["last_ble_name"])
        if "xinput_slot" in patch:
            try:
                slot = int(patch["xinput_slot"])  # type: ignore[arg-type]
                if 0 <= slot <= 3:
                    self.xinput_slot = slot
            except (TypeError, ValueError):
                pass
        if patch.get("last_controller_type") in ("", "keylinker", "ds4"):
            self.last_controller_type = str(patch["last_controller_type"])
        if "minimize_to_tray" in patch:
            self.minimize_to_tray = bool(patch["minimize_to_tray"])

    def save(self, path: Path | None = None) -> None:
        target = path or SETTINGS_FILE
        target.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp_name = tempfile.mkstemp(dir=str(target.parent), suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as fh:
                fh.write(json.dumps(asdict(self), indent=2))
            os.replace(tmp_name, target)
        except BaseException:
            try:
                os.unlink(tmp_name)
            except OSError:
                pass
            raise
