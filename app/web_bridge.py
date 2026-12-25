"""Qt-free pywebview JavaScript-to-Python bridge for Padn1ty.

Reuses all proven backend modules in `app/core/` (250 Hz XInput monitor,
on-demand BLE session with NORMAL_MODE + disconnect cleanup, hardware safety
guardrails, stick/trigger calibration math, and %APPDATA% profile storage).
"""

from __future__ import annotations

import asyncio
import json
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from contextlib import asynccontextmanager
from dataclasses import asdict
from pathlib import Path
from collections.abc import Callable
from typing import Any

from bleak import BleakScanner

from . import APP_NAME, PUBLIC_REPO, PUBLIC_REPO_URL, __version__
from .core import calibration, profiles, protocol as p, settings as cfg
from .core.ble_service import (
    SCAN_ROUND_S,
    VENDOR_MAC_PREFIXES,
    ControllerSnapshot,
    FoundDevice,
    _BleSession,
    is_keylinker_device,
)
from .core.ds4_service import (
    DS4_PROFILES_DIR,
    DS4Service,
    compute_calibrated_sticks_triggers,
    compute_ds4_stick_calibration,
    compute_ds4_trigger_calibration,
    enumerate_ds4_devices,
    export_ds4_profile_to_path,
    list_ds4_profiles as _list_ds4_profiles,
    list_running_app_exes,
    load_ds4_profile as _load_ds4_profile,
    parse_ds4_macro_sequence,
    save_ds4_profile as _save_ds4_profile,
)
from .core.xinput_monitor import StickStats, XInputMonitor


def _curve_to_dict(c: p.Curve) -> dict[str, Any]:
    return {
        "inner_deadzone": int(c.inner_deadzone),
        "outer_raw": int(c.outer_raw),
        "outer_deadzone": int(c.outer_deadzone),
        "point1": [int(c.point1[0]), int(c.point1[1])],
        "point2": [int(c.point2[0]), int(c.point2[1])],
        "flags": int(c.flags),
        "invert_x": bool(c.flags & p.FLAG_INVERT_X),
        "invert_y": bool(c.flags & p.FLAG_INVERT_Y),
        "swap": bool(c.flags & p.FLAG_SWAP),
        "max_progress": int(c.max_progress),
    }


def _curve_from_dict(d: dict[str, Any], max_progress: int) -> p.Curve:
    inner = int(d["inner_deadzone"])
    if "outer_raw" in d:
        outer_raw = int(d["outer_raw"])
    else:
        outer_raw = max_progress - int(d["outer_deadzone"])
    flags = int(d.get("flags", 0))
    if "invert_x" in d or "invert_y" in d or "swap" in d:
        flags = 0
        if d.get("invert_x"):
            flags |= p.FLAG_INVERT_X
        if d.get("invert_y"):
            flags |= p.FLAG_INVERT_Y
        if d.get("swap"):
            flags |= p.FLAG_SWAP
    p1 = d["point1"]
    p2 = d["point2"]
    c = p.Curve(
        inner_deadzone=inner,
        outer_raw=outer_raw,
        point1=(int(p1[0]), int(p1[1])),
        point2=(int(p2[0]), int(p2[1])),
        flags=flags,
        max_progress=max_progress,
    )
    c.validate()
    return c


def _stats_to_dict(st: StickStats) -> dict[str, Any]:
    return {
        "max_left": round(st.max_left, 4),
        "max_right": round(st.max_right, 4),
        "max_up": round(st.max_up, 4),
        "max_down": round(st.max_down, 4),
        "circularity_error_pct": round(st.circularity_error_pct, 2),
        "resting_jitter": round(st.rest_jitter, 4),
        "sector_max": [round(v, 4) for v in st.sector_max],
    }


def _snapshot_to_dict(snap: ControllerSnapshot) -> dict[str, Any]:
    caps = snap.capabilities
    info = snap.device_info
    raw_name = snap.device_name or snap.advertised_name or ""
    prod_name = p.product_name(raw_name, info.vid, info.pid) or raw_name or "KeyLinker Controller"
    return {
        "address": snap.address,
        "advertised_name": snap.advertised_name,
        "device_name": prod_name,
        "product_name": prod_name,
        "vid": info.vid,
        "pid": info.pid,
        "firmware": info.version,
        "capabilities": {
            "sticks": bool(caps.sticks),
            "triggers": bool(caps.triggers),
            "motors": bool(caps.motors),
            "changekey": bool(caps.changekey),
            "macros": bool(caps.macros),
            "second_gen_recover": bool(info.effective_generation and info.effective_generation >= 2),
            "macro_slots": list(caps.macro_slots),
        },
        "sticks": [_curve_to_dict(c) for c in snap.sticks],
        "triggers": [_curve_to_dict(c) for c in snap.triggers],
        "motor_left_pct": int(snap.motor_left_pct),
        "motor_right_pct": int(snap.motor_right_pct),
        "shutdown_minutes": snap.shutdown_minutes,
        "changekey_sources": list(snap.changekey_sources),
        "remappings": {str(k): int(v) for k, v in snap.remappings.items()},
        "macro_limits": dict(snap.macro_limits),
        "macros": {
            str(slot): {
                "sequence": prog.as_sequence(),
                "loop_ms": int(prog.loop_interval_ms),
            }
            for slot, prog in snap.macros.items()
        },
    }


def _profile_item_to_dict(path: Path, prof: profiles.ControllerProfile) -> dict[str, Any]:
    return {
        "path": str(path),
        "filename": path.name,
        "profile_name": prof.profile_name,
        "description": prof.description,
        "device": prof.device,
        "has_sticks": bool(prof.sticks),
        "has_triggers": bool(prof.triggers),
        "has_motor": bool(prof.has_motor),
        "has_remappings": prof.remappings is not None,
        "has_macros": prof.macros is not None,
    }


class KeyLinkerApi:
    """Thread-safe API exposed to the pywebview frontend via `window.pywebview.api`."""

    def __init__(self, start_monitor: bool = True) -> None:
        self._settings = cfg.AppSettings.load()
        self._monitor = XInputMonitor(slot=self._settings.xinput_slot)
        self._ds4 = DS4Service()
        self._controller_mode: str = ""
        if start_monitor:
            self._monitor.start()

        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(
            target=self._run_loop, name="KeyLinkerBleWeb", daemon=True
        )
        self._thread.start()

        self._active_session: _BleSession | None = None
        self._snapshot: ControllerSnapshot | None = None
        self._window: Any = None
        self._tray_minimize_cb: Callable[[], None] | None = None
        self._tray_quit_cb: Callable[[], None] | None = None
        self._ble_lock = threading.Lock()
        self._shutting_down = False
        self._bt_radio_state: str = "unknown"
        self._bt_radio_checked_at: float = 0.0
        self._bt_radio_checking: bool = False
        self._bt_radio_future: Any = None
        self._maybe_refresh_bt_radio(force=True)

    def attach_window(self, window: Any) -> None:
        self._window = window

    def attach_tray_callbacks(
        self,
        on_minimize: Callable[[], None] | None,
        on_quit: Callable[[], None] | None,
    ) -> None:
        self._tray_minimize_cb = on_minimize
        self._tray_quit_cb = on_quit

    def minimize_to_tray_now(self) -> dict[str, Any]:
        if self._tray_minimize_cb is not None:
            self._tray_minimize_cb()
        elif self._window is not None and hasattr(self._window, "hide"):
            self._window.hide()
        return {"ok": True}

    def quit_app_now(self) -> dict[str, Any]:
        if self._tray_quit_cb is not None:
            self._tray_quit_cb()
        else:
            self.shutdown()
            if self._window is not None and hasattr(self._window, "destroy"):
                self._window.destroy()
        return {"ok": True}

    def _run_loop(self) -> None:
        asyncio.set_event_loop(self._loop)
        self._loop.run_forever()

    @asynccontextmanager
    async def _session(self, address: str):
        sess = _BleSession(address)
        self._active_session = sess
        await sess.connect()
        try:
            yield sess
        finally:
            try:
                await sess.close()
            finally:
                self._active_session = None

    async def _ensure_prewrite_backup(self, sess: _BleSession, address: str):
        """Snapshot the controller before every write operation."""
        snap = await sess.read_snapshot()
        profiles.save_prewrite_backup(address, snap.to_profile("auto_prewrite_backup"))
        return snap

    def _run_ble(self, coro, timeout_s: float = 35.0):
        with self._ble_lock:
            fut = asyncio.run_coroutine_threadsafe(coro, self._loop)
            return fut.result(timeout=timeout_s)

    def _require_address(self, address: str = "") -> str:
        addr = (address or "").strip().upper()
        if addr:
            return addr
        if self._snapshot is not None and self._snapshot.address:
            return self._snapshot.address
        raise RuntimeError(
            "No controller confirmed yet. Scan, select your controller, "
            "and read its settings before writing."
        )

    # ------------------------------------------------------------------ #
    # Fast XInput & Init endpoints
    # ------------------------------------------------------------------ #

    def get_init_state(self) -> dict[str, Any]:
        key_options = [
            {"code": int(k), "name": k.name}
            for k in p.Key
            if k not in (p.Key.SELECT_LEGACY, p.Key.START_LEGACY)
        ]
        presets = {
            name: {
                "point1": [int(pts[0][0]), int(pts[0][1])],
                "point2": [int(pts[1][0]), int(pts[1][1])],
            }
            for name, pts in p.CURVE_PRESETS.items()
        }
        return {
            "ok": True,
            "settings": {
                "theme": self._settings.theme,
                "language": self._settings.language,
                "refresh_mode": self._settings.refresh_mode,
                "config_mode": self._settings.config_mode,
                "last_ble_address": self._settings.last_ble_address,
                "last_ble_name": self._settings.last_ble_name,
                "xinput_slot": self._settings.xinput_slot,
                "last_controller_type": self._settings.last_controller_type,
                "minimize_to_tray": bool(getattr(self._settings, "minimize_to_tray", False)),
            },
            "snapshot": _snapshot_to_dict(self._snapshot) if self._snapshot else None,
            "profiles": [
                _profile_item_to_dict(path, prof)
                for path, prof in profiles.list_profiles()
            ],
            "backups": [
                _profile_item_to_dict(path, prof)
                for path, prof in profiles.list_backups()
            ],
            "key_options": key_options,
            "curve_presets": presets,
            "app_info": {
                "name": APP_NAME,
                "version": __version__,
                "repo_url": PUBLIC_REPO_URL,
                "issues_url": f"{PUBLIC_REPO_URL}/issues",
                "releases_url": f"{PUBLIC_REPO_URL}/releases",
            },
        }

    @staticmethod
    def _parse_semver(tag: str) -> tuple[int, ...]:
        cleaned = (tag or "").strip().lstrip("vV")
        parts: list[int] = []
        for token in cleaned.split("."):
            m = re.match(r"^(\d+)", token.strip())
            if not m:
                break
            parts.append(int(m.group(1)))
        return tuple(parts) if parts else (0,)

    def check_for_updates(self) -> dict[str, Any]:
        api_url = f"https://api.github.com/repos/{PUBLIC_REPO}/releases/latest"
        req = urllib.request.Request(
            api_url,
            headers={
                "User-Agent": f"{APP_NAME}/{__version__}",
                "Accept": "application/vnd.github+json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=8.0) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            latest_tag = str(data.get("tag_name") or __version__).strip()
            release_url = str(data.get("html_url") or f"{PUBLIC_REPO_URL}/releases").strip()
            has_update = self._parse_semver(latest_tag) > self._parse_semver(__version__)
            return {
                "ok": True,
                "current": __version__,
                "latest": latest_tag,
                "has_update": has_update,
                "release_url": release_url,
            }
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                return {
                    "ok": True,
                    "current": __version__,
                    "latest": __version__,
                    "has_update": False,
                    "release_url": f"{PUBLIC_REPO_URL}/releases",
                }
            return {
                "ok": False,
                "error": "Tidak dapat menghubungi GitHub. Periksa koneksi internet Anda.",
            }
        except Exception:
            return {
                "ok": False,
                "error": "Tidak dapat menghubungi GitHub. Periksa koneksi internet Anda.",
            }

    @staticmethod
    def _is_allowed_external_url(url: str) -> bool:
        """Only the project's own GitHub repo (and its subpaths) may open."""
        try:
            parsed = urllib.parse.urlparse(url)
        except ValueError:
            return False
        repo_path = f"/{PUBLIC_REPO}"
        return (
            parsed.scheme == "https"
            and parsed.netloc == "github.com"
            and (parsed.path == repo_path or parsed.path.startswith(repo_path + "/"))
        )

    @staticmethod
    def _resolve_profile_path(path: str) -> Path:
        """Resolve a profile/backup path, rejecting anything outside the
        app's own profiles/backups directories."""
        target = Path(path).resolve()
        allowed = (profiles.PROFILES_DIR.resolve(), profiles.BACKUPS_DIR.resolve())
        if target.suffix.lower() != ".json" or not any(
            target.is_relative_to(base) for base in allowed
        ):
            raise ValueError("Profile path is outside the profiles/backups directory.")
        return target

    @staticmethod
    def _resolve_ds4_profile_path(path: str) -> Path:
        """Resolve a DS4 profile path, rejecting anything outside DS4_PROFILES_DIR."""
        target = Path(path).resolve()
        base = DS4_PROFILES_DIR.resolve()
        if target.suffix.lower() != ".json" or not target.is_relative_to(base):
            raise ValueError("DS4 profile path is outside the ds4_profiles directory.")
        return target

    def open_external_url(self, url: str) -> dict[str, Any]:
        if not isinstance(url, str) or not self._is_allowed_external_url(url):
            return {"ok": False, "error": "URL tidak diizinkan."}
        try:
            webbrowser.open(url)
            return {"ok": True}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    async def _query_bt_radio_state(self) -> str:
        try:
            import winrt.windows.devices.bluetooth as bt
            from winrt.windows.devices.radios import RadioState

            adapter = await bt.BluetoothAdapter.get_default_async()
            if adapter is None or not adapter.is_low_energy_supported:
                return "unsupported"
            radio = await adapter.get_radio_async()
            if radio is None:
                return "off"
            return "on" if radio.state == RadioState.ON else "off"
        except Exception:
            return "unknown"

    def _maybe_refresh_bt_radio(self, force: bool = False) -> None:
        if self._shutting_down or self._bt_radio_checking:
            return
        now = time.monotonic()
        if not force and (now - self._bt_radio_checked_at) < 2.0:
            return
        if not self._thread.is_alive() or not self._loop.is_running():
            return
        self._bt_radio_checking = True

        async def _refresh() -> None:
            try:
                if self._shutting_down:
                    return
                self._bt_radio_state = await self._query_bt_radio_state()
            finally:
                self._bt_radio_checked_at = time.monotonic()
                self._bt_radio_checking = False

        coro = _refresh()
        try:
            self._bt_radio_future = asyncio.run_coroutine_threadsafe(coro, self._loop)
        except RuntimeError:
            coro.close()
            self._bt_radio_checking = False

    def get_live_state(self) -> dict[str, Any]:
        self._maybe_refresh_bt_radio()
        snap, left_st, right_st = self._monitor.read_snapshot()
        return {
            "connected": snap.connected,
            "slot": snap.slot,
            "connected_slots": self._monitor.connected_slots(),
            "transport": snap.transport,
            "battery_level": snap.battery_level,
            "battery_pct": snap.battery_pct,
            "bt_radio": self._bt_radio_state,
            "lx": round(snap.lx, 4),
            "ly": round(snap.ly, 4),
            "rx": round(snap.rx, 4),
            "ry": round(snap.ry, 4),
            "lt": round(snap.lt, 4),
            "rt": round(snap.rt, 4),
            "buttons": snap.buttons,
            "pressed": snap.pressed_names(),
            "left_stats": _stats_to_dict(left_st),
            "right_stats": _stats_to_dict(right_st),
        }

    def set_slot(self, slot: int) -> dict[str, Any]:
        slot_int = max(0, min(3, int(slot)))
        self._monitor.set_slot(slot_int)
        self._settings.xinput_slot = slot_int
        self._settings.save()
        return {"ok": True, "slot": slot_int}

    def reset_monitor_stats(self) -> dict[str, Any]:
        self._monitor.reset_stats()
        return {"ok": True}

    def test_rumble(self, left_pct: int, right_pct: int, duration_ms: int = 1000) -> dict[str, Any]:
        self._monitor.test_rumble(
            int(left_pct),
            int(right_pct),
            duration_s=max(0.1, int(duration_ms) / 1000.0),
        )
        return {"ok": True}

    def set_rumble_continuous(
        self, enabled: bool, left_pct: int = 80, right_pct: int = 80
    ) -> dict[str, Any]:
        if enabled:
            self._monitor.set_rumble(int(left_pct), int(right_pct))
        else:
            self._monitor.stop_rumble()
        return {"ok": True, "enabled": bool(enabled)}

    def update_settings(self, patch: dict[str, Any]) -> dict[str, Any]:
        if not isinstance(patch, dict):
            return {"ok": False, "error": "Invalid settings payload"}
        if patch.get("theme") in ("dark", "light"):
            self._settings.theme = patch["theme"]
        if patch.get("language") in ("id", "en"):
            self._settings.language = patch["language"]
        if str(patch.get("refresh_mode", "")) in ("auto", "60", "120"):
            self._settings.refresh_mode = str(patch["refresh_mode"])
        if patch.get("config_mode") in ("simple", "advance"):
            self._settings.config_mode = patch["config_mode"]
        if "last_ble_address" in patch:
            self._settings.last_ble_address = str(patch["last_ble_address"]).upper()
        if "last_ble_name" in patch:
            self._settings.last_ble_name = str(patch["last_ble_name"])
        if "minimize_to_tray" in patch:
            self._settings.minimize_to_tray = bool(patch["minimize_to_tray"])
        self._settings.save()
        return {"ok": True}

    # ------------------------------------------------------------------ #
    # BLE Discovery, Snapshot & Write Operations
    # ------------------------------------------------------------------ #

    async def _scan_async(self, timeout_s: float = 5.0) -> list[FoundDevice]:
        found_map: dict[str, FoundDevice] = {}

        def _seen(device, adv) -> None:
            name = getattr(adv, "local_name", None) or device.name or ""
            rssi = getattr(adv, "rssi", None)
            uuids = getattr(adv, "service_uuids", ()) or ()
            if is_keylinker_device(name, device.address, uuids):
                addr = device.address.upper()
                prev = found_map.get(addr)
                best_rssi = (
                    rssi
                    if prev is None or (rssi is not None and (prev.rssi is None or rssi > prev.rssi))
                    else prev.rssi
                )
                found_map[addr] = FoundDevice(
                    address=addr,
                    name=name or (prev.name if prev else "") or "Unknown KeyLinker",
                    rssi=best_rssi,
                    is_known_prefix=addr.startswith(VENDOR_MAC_PREFIXES),
                )

        remaining = timeout_s
        while remaining > 0:
            window = min(SCAN_ROUND_S, remaining)
            scanner = BleakScanner(detection_callback=_seen)
            await scanner.start()
            try:
                await asyncio.sleep(window)
            finally:
                await scanner.stop()
            remaining -= window

        return sorted(
            found_map.values(),
            key=lambda d: (not d.is_known_prefix, -(d.rssi if d.rssi is not None else -999)),
        )

    def scan_devices(self, timeout_s: float = 5.0) -> dict[str, Any]:
        try:
            devices = self._run_ble(self._scan_async(float(timeout_s)), timeout_s=float(timeout_s) + 10.0)
            return {
                "ok": True,
                "devices": [
                    {
                        "address": d.address,
                        "name": d.name,
                        "rssi": d.rssi,
                        "is_known_prefix": d.is_known_prefix,
                    }
                    for d in devices
                ],
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def read_controller(self, address: str = "", advertised_name: str = "") -> dict[str, Any]:
        async def _task():
            target_addr = (address or "").strip().upper()
            adv_name = advertised_name
            if not target_addr and self._snapshot is not None:
                target_addr = self._snapshot.address
                adv_name = adv_name or self._snapshot.advertised_name
            if not target_addr and self._settings.last_ble_address:
                target_addr = self._settings.last_ble_address.upper()
                adv_name = adv_name or self._settings.last_ble_name
            if not target_addr:
                raise RuntimeError(
                    "Select your controller from the scan list first, "
                    "so settings are never read from or written to a nearby device."
                )

            async with self._session(target_addr) as sess:
                return await sess.read_snapshot(advertised_name=adv_name)

        try:
            snap = self._run_ble(_task(), timeout_s=35.0)
            self._snapshot = snap
            self._settings.last_ble_address = snap.address
            self._settings.last_ble_name = snap.device_name or snap.advertised_name
            self._settings.save()
            return {"ok": True, "snapshot": _snapshot_to_dict(snap)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def write_sticks(self, curves: list[dict[str, Any]]) -> dict[str, Any]:
        try:
            addr = self._require_address()
            parsed = [_curve_from_dict(c, p.STICK_MAX_PROGRESS) for c in curves]

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    return await sess.write_curves("sticks", parsed)

            got = self._run_ble(_task())
            if self._snapshot is not None:
                self._snapshot.sticks = list(got)
            self._monitor.reset_stats()
            return {"ok": True, "sticks": [_curve_to_dict(c) for c in got]}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def write_triggers(self, curves: list[dict[str, Any]]) -> dict[str, Any]:
        try:
            addr = self._require_address()
            parsed = [_curve_from_dict(c, p.TRIGGER_MAX_PROGRESS) for c in curves]

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    return await sess.write_curves("triggers", parsed)

            got = self._run_ble(_task())
            if self._snapshot is not None:
                self._snapshot.triggers = list(got)
            self._monitor.reset_stats()
            return {"ok": True, "triggers": [_curve_to_dict(c) for c in got]}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def write_motor_and_sleep(
        self, left_pct: int, right_pct: int, shutdown_minutes: int | None
    ) -> dict[str, Any]:
        try:
            addr = self._require_address()
            l_val = max(0, min(100, int(left_pct)))
            r_val = max(0, min(100, int(right_pct)))
            shut_val = None if shutdown_minutes is None else max(1, min(30, int(shutdown_minutes)))

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    return await sess.write_motor_and_sleep(l_val, r_val, shut_val)

            got_l, got_r, got_shut = self._run_ble(_task())
            if self._snapshot is not None:
                self._snapshot.motor_left_pct = got_l
                self._snapshot.motor_right_pct = got_r
                self._snapshot.shutdown_minutes = got_shut
            return {
                "ok": True,
                "motor_left_pct": got_l,
                "motor_right_pct": got_r,
                "shutdown_minutes": got_shut,
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def write_remappings(self, changes: dict[str, int]) -> dict[str, Any]:
        try:
            addr = self._require_address()
            parsed = {int(k): int(v) for k, v in changes.items()}

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    return await sess.write_remappings(parsed)

            got = self._run_ble(_task())
            if self._snapshot is not None:
                self._snapshot.remappings = dict(got)
            return {"ok": True, "remappings": {str(k): int(v) for k, v in got.items()}}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def write_macro(self, slot: int, sequence: str, loop_ms: int = 0) -> dict[str, Any]:
        try:
            addr = self._require_address()
            slot_int = int(slot)
            if not 1 <= slot_int <= 8:
                raise ValueError("Macro slot must be between 1 and 8.")
            loop_int = max(0, int(loop_ms))

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    return await sess.write_macro(slot_int, sequence, loop_ms=loop_int)

            got = self._run_ble(_task())
            if self._snapshot is not None:
                if got is None:
                    self._snapshot.macros.pop(slot_int, None)
                else:
                    self._snapshot.macros[slot_int] = got
            return {
                "ok": True,
                "slot": slot_int,
                "macro": (
                    {"sequence": got.as_sequence(), "loop_ms": got.loop_interval_ms}
                    if got
                    else None
                ),
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def clear_macro(self, slot: int) -> dict[str, Any]:
        try:
            addr = self._require_address()
            slot_int = int(slot)

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    await sess.clear_macro(slot_int)

            self._run_ble(_task())
            if self._snapshot is not None:
                self._snapshot.macros.pop(slot_int, None)
            return {"ok": True, "slot": slot_int}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    # ------------------------------------------------------------------ #
    # Guided Calibration (Stick & Trigger)
    # ------------------------------------------------------------------ #

    def compute_and_apply_stick_cal(
        self,
        left_rest: list[list[float]],
        left_samples: list[list[float]],
        right_rest: list[list[float]],
        right_samples: list[list[float]],
        apply_to_controller: bool = False,
    ) -> dict[str, Any]:
        try:
            cur_l_curve = (
                self._snapshot.sticks[0]
                if self._snapshot and len(self._snapshot.sticks) >= 1
                else None
            )
            cur_r_curve = (
                self._snapshot.sticks[1]
                if self._snapshot and len(self._snapshot.sticks) >= 2
                else None
            )
            cur_l_outer = cur_l_curve.outer_deadzone if cur_l_curve else 92
            cur_r_outer = cur_r_curve.outer_deadzone if cur_r_curve else 92
            l_flags = cur_l_curve.flags if cur_l_curve else 0
            r_flags = cur_r_curve.flags if cur_r_curve else 0

            l_res = calibration.compute_stick_calibration(
                "left",
                [(float(x), float(y)) for x, y in left_rest],
                [(float(x), float(y)) for x, y in left_samples],
                base_flags=l_flags,
                current_outer_deadzone=cur_l_outer,
                current_curve=cur_l_curve,
            )
            r_res = calibration.compute_stick_calibration(
                "right",
                [(float(x), float(y)) for x, y in right_rest],
                [(float(x), float(y)) for x, y in right_samples],
                base_flags=r_flags,
                current_outer_deadzone=cur_r_outer,
                current_curve=cur_r_curve,
            )

            curves = [l_res.recommended_curve, r_res.recommended_curve]
            applied = False
            if apply_to_controller:
                addr = self._require_address()

                async def _task():
                    async with self._session(addr) as sess:
                        await self._ensure_prewrite_backup(sess, addr)
                        return await sess.write_curves("sticks", curves)

                curves = self._run_ble(_task())
                if self._snapshot is not None:
                    self._snapshot.sticks = list(curves)
                self._monitor.reset_stats()
                applied = True

            return {
                "ok": True,
                "applied": applied,
                "snapshot": _snapshot_to_dict(self._snapshot) if self._snapshot else None,
                "left": {
                    "sectors_covered": l_res.sectors_covered,
                    "circularity_error_pct": round(l_res.raw_circularity_error_pct, 2),
                    "outer_preserved": l_res.outer_preserved,
                    "curve": _curve_to_dict(curves[0]),
                },
                "right": {
                    "sectors_covered": r_res.sectors_covered,
                    "circularity_error_pct": round(r_res.raw_circularity_error_pct, 2),
                    "outer_preserved": r_res.outer_preserved,
                    "curve": _curve_to_dict(curves[1]),
                },
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def compute_and_apply_trigger_cal(
        self,
        lt_rest: list[float],
        lt_peaks: list[float],
        rt_rest: list[float],
        rt_peaks: list[float],
        apply_to_controller: bool = False,
    ) -> dict[str, Any]:
        try:
            cur_lt_outer = (
                self._snapshot.triggers[0].outer_deadzone
                if self._snapshot and len(self._snapshot.triggers) >= 1
                else p.TRIGGER_MAX_PROGRESS
            )
            cur_rt_outer = (
                self._snapshot.triggers[1].outer_deadzone
                if self._snapshot and len(self._snapshot.triggers) >= 2
                else p.TRIGGER_MAX_PROGRESS
            )
            lt_res = calibration.compute_trigger_calibration(
                "LT",
                [float(v) for v in lt_rest],
                [float(v) for v in lt_peaks],
                current_outer_deadzone=cur_lt_outer,
            )
            rt_res = calibration.compute_trigger_calibration(
                "RT",
                [float(v) for v in rt_rest],
                [float(v) for v in rt_peaks],
                current_outer_deadzone=cur_rt_outer,
            )
            curves = [lt_res.recommended_curve, rt_res.recommended_curve]
            applied = False
            if apply_to_controller:
                addr = self._require_address()

                async def _task():
                    async with self._session(addr) as sess:
                        await self._ensure_prewrite_backup(sess, addr)
                        return await sess.write_curves("triggers", curves)

                curves = self._run_ble(_task())
                if self._snapshot is not None:
                    self._snapshot.triggers = list(curves)
                self._monitor.reset_stats()
                applied = True

            return {
                "ok": True,
                "applied": applied,
                "snapshot": _snapshot_to_dict(self._snapshot) if self._snapshot else None,
                "lt": {
                    "rest_max": round(lt_res.rest_max, 4),
                    "max_pull": round(lt_res.max_pull, 4),
                    "outer_preserved": lt_res.outer_preserved,
                    "curve": _curve_to_dict(curves[0]),
                },
                "rt": {
                    "rest_max": round(rt_res.rest_max, 4),
                    "max_pull": round(rt_res.max_pull, 4),
                    "outer_preserved": rt_res.outer_preserved,
                    "curve": _curve_to_dict(curves[1]),
                },
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def reset_curves_for_raw_cal(self, target: str = "sticks") -> dict[str, Any]:
        """Reset stick or trigger curves to neutral 1:1 linear so raw sensor reach is exposed."""
        try:
            if target not in ("sticks", "triggers"):
                raise ValueError(f"Invalid target: {target}")
            if self._snapshot is None:
                read_res = self.read_controller()
                if not read_res.get("ok"):
                    return read_res
            addr = self._require_address()
            if target == "sticks":
                existing = self._snapshot.sticks if self._snapshot else []
                max_prog = p.STICK_MAX_PROGRESS
                inner_dz = 4
            else:
                existing = self._snapshot.triggers if self._snapshot else []
                max_prog = p.TRIGGER_MAX_PROGRESS
                inner_dz = 2

            neutral_curves = [
                p.Curve(
                    inner_deadzone=inner_dz,
                    outer_raw=0,
                    point1=p.LINEAR_POINT1,
                    point2=p.LINEAR_POINT2,
                    flags=existing[idx].flags if idx < len(existing) else 0,
                    max_progress=max_prog,
                )
                for idx in range(2)
            ]
            for c in neutral_curves:
                c.validate()

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    return await sess.write_curves(target, neutral_curves)

            got = self._run_ble(_task())
            if self._snapshot is not None:
                if target == "sticks":
                    self._snapshot.sticks = list(got)
                else:
                    self._snapshot.triggers = list(got)
            self._monitor.reset_stats()
            return {
                "ok": True,
                "snapshot": _snapshot_to_dict(self._snapshot) if self._snapshot else None,
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    # ------------------------------------------------------------------ #
    # Profiles, Backups & Factory Reset
    # ------------------------------------------------------------------ #

    def list_all_profiles(self) -> dict[str, Any]:
        return {
            "ok": True,
            "profiles": [
                _profile_item_to_dict(path, prof)
                for path, prof in profiles.list_profiles()
            ],
            "backups": [
                _profile_item_to_dict(path, prof)
                for path, prof in profiles.list_backups()
            ],
        }

    def save_current_profile(self, name: str, description: str = "") -> dict[str, Any]:
        try:
            clean_name = (name or "").strip()
            if not clean_name:
                raise ValueError("Profile name cannot be empty.")
            if self._snapshot is None:
                raise RuntimeError("Read controller settings first before saving a profile.")
            prof = self._snapshot.to_profile(clean_name, description=description.strip())
            saved_path = profiles.save_profile(prof)
            return {
                "ok": True,
                "profile": _profile_item_to_dict(saved_path, prof),
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def delete_saved_profile(self, path: str) -> dict[str, Any]:
        try:
            target = Path(path).resolve()
            base = profiles.PROFILES_DIR.resolve()
            if target.suffix.lower() != ".json" or not target.is_relative_to(base):
                raise ValueError("Cannot delete files outside profiles directory.")
            if target.exists():
                target.unlink()
            return {"ok": True}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def apply_saved_profile(self, path: str) -> dict[str, Any]:
        try:
            addr = self._require_address()
            prof = profiles.load_profile(self._resolve_profile_path(path))

            async def _apply(sess, profile, caps):
                if profile.sticks and caps.sticks:
                    await sess.write_curves("sticks", profile.sticks)
                if profile.triggers and caps.triggers:
                    await sess.write_curves("triggers", profile.triggers)
                if profile.has_motor and caps.motors:
                    await sess.write_motor_and_sleep(
                        profile.motor_left_pct if profile.motor_left_pct is not None else 50,
                        profile.motor_right_pct if profile.motor_right_pct is not None else 50,
                        profile.shutdown_minutes,
                    )
                if profile.remappings is not None and caps.changekey:
                    await sess.write_remappings(profile.remappings)
                if profile.macros is not None and caps.macros:
                    for slot, data in profile.macros.items():
                        seq = str(data.get("sequence", "")).strip()
                        if seq and seq.lower() != "empty":
                            await sess.write_macro(
                                slot, seq, loop_ms=int(data.get("loop_ms", 0))
                            )
                        else:
                            await sess.clear_macro(slot)

            async def _task():
                async with self._session(addr) as sess:
                    before = await self._ensure_prewrite_backup(sess, addr)
                    caps = await sess.read_capabilities()
                    try:
                        await _apply(sess, prof, caps)
                    except Exception:
                        # Roll back to the pre-apply snapshot so the
                        # controller is never left half-configured.
                        try:
                            await _apply(sess, before.to_profile("rollback"), caps)
                        except Exception:
                            pass
                        raise
                    return await sess.read_snapshot()

            snap = self._run_ble(_task(), timeout_s=45.0)
            self._snapshot = snap
            self._monitor.reset_stats()
            return {"ok": True, "snapshot": _snapshot_to_dict(snap)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def import_profile_dialog(self) -> dict[str, Any]:
        try:
            if self._window is None:
                return {"ok": False, "error": "Window not attached"}
            import webview

            selected = self._window.create_file_dialog(
                webview.OPEN_DIALOG,
                allow_multiple=False,
                file_types=("JSON Profile (*.json)",),
            )
            if not selected:
                return {"ok": True, "cancelled": True}
            src = Path(selected[0])
            prof = profiles.load_profile(src)
            saved = profiles.save_profile(prof)
            return {"ok": True, "profile": _profile_item_to_dict(saved, prof)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def export_profile_dialog(self, path: str) -> dict[str, Any]:
        try:
            if self._window is None:
                return {"ok": False, "error": "Window not attached"}
            import webview

            prof = profiles.load_profile(self._resolve_profile_path(path))
            selected = self._window.create_file_dialog(
                webview.SAVE_DIALOG,
                save_filename=f"{Path(path).stem}.json",
                file_types=("JSON Profile (*.json)",),
            )
            if not selected:
                return {"ok": True, "cancelled": True}
            target = Path(selected if isinstance(selected, str) else selected[0])
            profiles.export_profile_to_path(prof, target)
            return {"ok": True, "exported_to": str(target)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def factory_reset_controller(self) -> dict[str, Any]:
        try:
            addr = self._require_address()
            generation = (
                self._snapshot.device_info.effective_generation
                if self._snapshot is not None
                else None
            )
            if generation is None:
                raise RuntimeError(
                    "Controller generation is unknown; read the controller "
                    "settings again before factory reset."
                )
            second_gen = generation >= 2

            async def _task():
                async with self._session(addr) as sess:
                    await self._ensure_prewrite_backup(sess, addr)
                    await sess.factory_reset(second_generation=second_gen)

            self._run_ble(_task())
            self._snapshot = None
            return {"ok": True}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    # ------------------------------------------------------------------ #
    # Controller Mode & DualShock 4 (DS4) Endpoints
    # ------------------------------------------------------------------ #

    def select_controller_mode(self, mode: str) -> dict[str, Any]:
        target = (mode or "").strip().lower()
        if target not in ("keylinker", "ds4"):
            return {"ok": False, "error": f"Invalid controller mode: {mode}"}
        self._controller_mode = target
        self._settings.last_controller_type = target
        try:
            self._settings.save()
        except Exception:
            pass
        if target == "ds4":
            try:
                self._monitor.stop_rumble()
            except Exception:
                pass
            self._ds4.start()
        else:
            self._ds4.stop()
        return {
            "ok": True,
            "mode": target,
            "ds4_status": self._ds4.get_status(),
        }

    def detect_connected_controllers(self) -> dict[str, Any]:
        xinput_slots = self._monitor.connected_slots()
        virtual_x360_active = bool(self._ds4.xinput_bridge_active)
        physical_xinput_count = max(0, len(xinput_slots) - (1 if virtual_x360_active else 0))
        ds4_devices = self._ds4.list_devices(force=True)
        ds4_count = len(ds4_devices)
        if ds4_count > 0 and physical_xinput_count == 0:
            recommended = "ds4"
        elif physical_xinput_count > 0 and ds4_count == 0:
            recommended = "keylinker"
        elif ds4_count > 0 and physical_xinput_count > 0:
            recommended = "both"
        else:
            recommended = "none"
        return {
            "ok": True,
            "recommended": recommended,
            "xinput_slots": xinput_slots,
            "physical_xinput_count": physical_xinput_count,
            "virtual_x360_active": virtual_x360_active,
            "ds4_devices": ds4_devices,
            "ds4_count": ds4_count,
        }

    def select_ds4_device(self, device_id: str) -> dict[str, Any]:
        try:
            return self._ds4.select_device(str(device_id))
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def get_controller_mode(self) -> dict[str, Any]:
        return {"ok": True, "mode": self._controller_mode}

    def get_ds4_status(self) -> dict[str, Any]:
        return self._ds4.get_status()

    def get_ds4_live_state(self) -> dict[str, Any]:
        snap, left_st, right_st = self._ds4.read_snapshot()
        ds4_cfg = self._ds4.get_config()
        eff_x360 = self._ds4.read_effective_x360()
        cal_lx, cal_ly, cal_rx, cal_ry, cal_lt, cal_rt = compute_calibrated_sticks_triggers(
            snap, ds4_cfg
        )
        other_xinput_count = max(
            0, len(self._monitor.connected_slots()) - (1 if self._ds4.xinput_bridge_active else 0)
        )
        return {
            "ok": True,
            "connected": snap.connected,
            "connection_type": snap.connection_type if snap.connected else "none",
            "battery_pct": snap.battery_pct if snap.connected else 0,
            "charging": snap.charging if snap.connected else False,
            "vigembus_available": self._ds4.vigembus_available,
            "xinput_bridge_active": self._ds4.xinput_bridge_active,
            "devices": self._ds4.list_devices(),
            "selected_device_id": self._ds4._selected_device_id,
            "other_xinput_count": other_xinput_count,
            "touchpad_mouse_enabled": ds4_cfg.touchpad_mouse_enabled,
            "gyro_enabled": ds4_cfg.gyro_enabled,
            "gyro_cal": self._ds4.get_gyro_calibration_status(),
            "last_shortcut_event": self._ds4.get_last_shortcut_event(),
            "x360_buttons": eff_x360["buttons"],
            "x360_lt": eff_x360["lt"],
            "x360_rt": eff_x360["rt"],
            "active_macro_slot": eff_x360["active_macro_slot"],
            "lx": round(cal_lx, 4),
            "ly": round(cal_ly, 4),
            "rx": round(cal_rx, 4),
            "ry": round(cal_ry, 4),
            "lt": round(cal_lt, 4),
            "rt": round(cal_rt, 4),
            "raw_lx": round(snap.lx, 4),
            "raw_ly": round(snap.ly, 4),
            "raw_rx": round(snap.rx, 4),
            "raw_ry": round(snap.ry, 4),
            "raw_lt": round(snap.lt, 4),
            "raw_rt": round(snap.rt, 4),
            "buttons": dict(snap.buttons),
            "gyro": {"x": int(snap.gyro[0]), "y": int(snap.gyro[1]), "z": int(snap.gyro[2])},
            "accel": {"x": int(snap.accel[0]), "y": int(snap.accel[1]), "z": int(snap.accel[2])},
            "pitch_deg": round(float(snap.pitch_deg), 1),
            "roll_deg": round(float(snap.roll_deg), 1),
            "touchpad": {
                "clicked": bool(snap.buttons.get("touchpad")),
                "fingers": [dict(f) for f in snap.touches],
            },
            "left_stats": _stats_to_dict(left_st),
            "right_stats": _stats_to_dict(right_st),
        }

    def get_ds4_config(self) -> dict[str, Any]:
        return {"ok": True, "config": asdict(self._ds4.get_config())}

    def update_ds4_config(self, patch: dict[str, Any]) -> dict[str, Any]:
        if not isinstance(patch, dict):
            return {"ok": False, "error": "Invalid DS4 config payload"}
        try:
            updated = self._ds4.update_config(patch)
            return {"ok": True, "config": asdict(updated)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def test_ds4_rumble(
        self, left_pct: int, right_pct: int, duration_ms: int = 400
    ) -> dict[str, Any]:
        try:
            return self._ds4.test_rumble(int(left_pct), int(right_pct), int(duration_ms))
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def set_ds4_lightbar(self, hex_color: str, brightness: int = 100) -> dict[str, Any]:
        try:
            return self._ds4.set_lightbar(str(hex_color), int(brightness))
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def toggle_ds4_xinput_bridge(self, enabled: bool) -> dict[str, Any]:
        try:
            return self._ds4.toggle_xinput_bridge(bool(enabled))
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def calibrate_ds4_gyro(self) -> dict[str, Any]:
        try:
            return self._ds4.calibrate_gyro_zero()
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def start_ds4_gyro_calibration(self, duration_s: float = 2.0) -> dict[str, Any]:
        try:
            return self._ds4.start_gyro_calibration(duration_s)
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def get_ds4_gyro_calibration_status(self) -> dict[str, Any]:
        return self._ds4.get_gyro_calibration_status()

    def reset_ds4_gyro_calibration(self) -> dict[str, Any]:
        try:
            return self._ds4.reset_gyro_calibration()
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def reset_ds4_stats(self) -> dict[str, Any]:
        self._ds4.reset_stats()
        return {"ok": True}

    def set_ds4_rumble_continuous(
        self, enabled: bool, left_pct: int = 80, right_pct: int = 80
    ) -> dict[str, Any]:
        try:
            return self._ds4.set_rumble_continuous(bool(enabled), int(left_pct), int(right_pct))
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def validate_ds4_macro(self, sequence: str) -> dict[str, Any]:
        try:
            steps = parse_ds4_macro_sequence(str(sequence))
            return {"ok": True, "steps": len(steps)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def compute_and_apply_ds4_stick_cal(
        self,
        left_rest: list[list[float]],
        left_samples: list[list[float]],
        right_rest: list[list[float]],
        right_samples: list[list[float]],
        apply_to_config: bool = False,
    ) -> dict[str, Any]:
        try:
            cur = self._ds4.get_config()
            res = compute_ds4_stick_calibration(
                [(float(x), float(y)) for x, y in left_rest],
                [(float(x), float(y)) for x, y in left_samples],
                [(float(x), float(y)) for x, y in right_rest],
                [(float(x), float(y)) for x, y in right_samples],
                current_left_outer=cur.left_outer_deadzone,
                current_right_outer=cur.right_outer_deadzone,
            )
            applied = False
            updated_cfg = cur
            if apply_to_config:
                updated_cfg = self._ds4.update_config(
                    {
                        "left_inner_deadzone": res["left"]["inner_deadzone"],
                        "left_outer_deadzone": res["left"]["outer_deadzone"],
                        "right_inner_deadzone": res["right"]["inner_deadzone"],
                        "right_outer_deadzone": res["right"]["outer_deadzone"],
                    }
                )
                self._ds4.reset_stats()
                applied = True
            return {
                "ok": True,
                "applied": applied,
                "left": res["left"],
                "right": res["right"],
                "config": asdict(updated_cfg),
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def compute_and_apply_ds4_trigger_cal(
        self,
        lt_rest: list[float],
        lt_peaks: list[float],
        rt_rest: list[float],
        rt_peaks: list[float],
        apply_to_config: bool = False,
    ) -> dict[str, Any]:
        try:
            res = compute_ds4_trigger_calibration(
                [float(v) for v in lt_rest],
                [float(v) for v in lt_peaks],
                [float(v) for v in rt_rest],
                [float(v) for v in rt_peaks],
            )
            applied = False
            updated_cfg = self._ds4.get_config()
            if apply_to_config:
                updated_cfg = self._ds4.update_config(
                    {"trigger_deadzone": res["trigger_deadzone"]}
                )
                self._ds4.reset_stats()
                applied = True
            return {
                "ok": True,
                "applied": applied,
                "trigger_deadzone": res["trigger_deadzone"],
                "lt": res["lt"],
                "rt": res["rt"],
                "config": asdict(updated_cfg),
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def list_ds4_profiles(self) -> dict[str, Any]:
        try:
            return {"ok": True, "profiles": _list_ds4_profiles()}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def save_ds4_profile(self, name: str, description: str = "") -> dict[str, Any]:
        try:
            prof = _save_ds4_profile(name, self._ds4.get_config(), description=description)
            return {"ok": True, "profile": prof}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def apply_ds4_profile(self, path: str) -> dict[str, Any]:
        try:
            prof = _load_ds4_profile(self._resolve_ds4_profile_path(path))
            updated = self._ds4.update_config(prof["config"])
            return {"ok": True, "profile": prof, "config": asdict(updated)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def delete_ds4_profile(self, path: str) -> dict[str, Any]:
        try:
            target = self._resolve_ds4_profile_path(path)
            if target.exists():
                target.unlink()
            return {"ok": True}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def import_ds4_profile_dialog(self) -> dict[str, Any]:
        try:
            if self._window is None:
                return {"ok": False, "error": "Window not attached"}
            import webview

            selected = self._window.create_file_dialog(
                webview.OPEN_DIALOG,
                allow_multiple=False,
                file_types=("JSON Profile (*.json)",),
            )
            if not selected:
                return {"ok": True, "cancelled": True}
            src = Path(selected[0])
            loaded = _load_ds4_profile(src)
            saved = _save_ds4_profile(
                loaded["profile_name"],
                self._ds4.get_config().apply_patch(loaded["config"]),
                description=loaded["description"],
            )
            return {"ok": True, "profile": saved}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def export_ds4_profile_dialog(self, path: str) -> dict[str, Any]:
        try:
            if self._window is None:
                return {"ok": False, "error": "Window not attached"}
            import webview

            loaded = _load_ds4_profile(self._resolve_ds4_profile_path(path))
            selected = self._window.create_file_dialog(
                webview.SAVE_DIALOG,
                save_filename=f"{Path(path).stem}.json",
                file_types=("JSON Profile (*.json)",),
            )
            if not selected:
                return {"ok": True, "cancelled": True}
            target = Path(selected if isinstance(selected, str) else selected[0])
            export_ds4_profile_to_path(loaded, target)
            return {"ok": True, "exported_to": str(target)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def list_running_apps(self) -> dict[str, Any]:
        try:
            return {"ok": True, "apps": list_running_app_exes()}
        except Exception as exc:
            return {"ok": False, "error": str(exc), "apps": []}

    def reset_ds4_config_defaults(self) -> dict[str, Any]:
        try:
            updated = self._ds4.reset_config_defaults()
            self._ds4.reset_stats()
            return {"ok": True, "config": asdict(updated)}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    # ------------------------------------------------------------------ #
    # Clean Shutdown
    # ------------------------------------------------------------------ #

    def shutdown(self) -> None:
        self._shutting_down = True
        try:
            self._ds4.stop()
        except Exception:
            pass
        try:
            self._monitor.stop()
        except Exception:
            pass
        if self._active_session is not None and self._loop.is_running():
            fut = asyncio.run_coroutine_threadsafe(self._active_session.close(), self._loop)
            try:
                fut.result(timeout=2.5)
            except Exception:
                pass
        if self._bt_radio_future is not None and not self._bt_radio_future.done():
            try:
                self._bt_radio_future.cancel()
            except Exception:
                pass
        if self._loop.is_running():
            async def _drain_and_stop() -> None:
                current = asyncio.current_task()
                pending = [
                    task
                    for task in asyncio.all_tasks(self._loop)
                    if task is not current and not task.done()
                ]
                for task in pending:
                    task.cancel()
                if pending:
                    await asyncio.gather(*pending, return_exceptions=True)
                self._loop.stop()

            try:
                fut = asyncio.run_coroutine_threadsafe(_drain_and_stop(), self._loop)
                fut.result(timeout=2.0)
            except Exception:
                try:
                    self._loop.call_soon_threadsafe(self._loop.stop)
                except RuntimeError:
                    pass
        if self._thread.is_alive():
            self._thread.join(timeout=2.0)
        if not self._loop.is_running() and not self._loop.is_closed():
            try:
                self._loop.close()
            except Exception:
                pass
