"""DualShock 4 (DS4) HID service with USB/Bluetooth support and Virtual Xbox 360 bridge."""

from __future__ import annotations

import ctypes
import json
import math
import os
import re
import struct
import sys
import tempfile
import threading
import time
import zlib
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Callable

from . import calibration, settings as cfg
from .profiles import _atomic_write_text, _sanitize_name
from .xinput_monitor import StickStats, _StickTracker

try:
    import hid as _hid_mod  # type: ignore[import-untyped]
except Exception:
    _hid_mod = None

try:
    import vgamepad as _vg_mod  # type: ignore[import-untyped]
except Exception:
    _vg_mod = None

DS4_VID = 0x054C
DS4_PIDS: tuple[int, ...] = (0x05C4, 0x09CC, 0x0BA0)
DS4_PID_NAMES: dict[int, str] = {
    0x05C4: "DualShock 4 (CUH-ZCT1)",
    0x09CC: "DualShock 4 v2 (CUH-ZCT2)",
    0x0BA0: "DualShock 4 Wireless Adapter",
}
DS4_TOUCH_MAX_X = 1919
DS4_TOUCH_MAX_Y = 942
DS4_ACCEL_1G = 8192.0
DS4_WAKE_GAP_SECONDS = 3.0
DS4_LIGHTBAR_RESYNC_COOLDOWN = 1.0

DS4_CONFIG_FILE: Path = cfg.CONFIG_DIR / "ds4_config.json"
DS4_PROFILES_DIR: Path = cfg.get_app_data_dir() / "ds4_profiles"
MAX_DS4_PROFILE_BYTES = 1_048_576  # 1 MB

DS4_REMAP_KEYS: tuple[str, ...] = (
    "cross",
    "circle",
    "square",
    "triangle",
    "l1",
    "r1",
    "share",
    "options",
    "l3",
    "r3",
    "ps",
    "touchpad",
    "dpad_up",
    "dpad_down",
    "dpad_left",
    "dpad_right",
)

DS4_DEFAULT_X360_MAP: dict[str, str] = {
    "cross": "A",
    "circle": "B",
    "square": "X",
    "triangle": "Y",
    "l1": "LB",
    "r1": "RB",
    "share": "BACK",
    "options": "START",
    "l3": "L3",
    "r3": "R3",
    "ps": "GUIDE",
    "touchpad": "NONE",
    "dpad_up": "DPAD_UP",
    "dpad_down": "DPAD_DOWN",
    "dpad_left": "DPAD_LEFT",
    "dpad_right": "DPAD_RIGHT",
}

VALID_X360_TARGETS: frozenset[str] = frozenset(DS4_DEFAULT_X360_MAP.values())

X360_OUTPUT_ORDER: tuple[str, ...] = (
    "A",
    "B",
    "X",
    "Y",
    "LB",
    "RB",
    "BACK",
    "START",
    "L3",
    "R3",
    "GUIDE",
    "DPAD_UP",
    "DPAD_DOWN",
    "DPAD_LEFT",
    "DPAD_RIGHT",
)

_MACRO_TOKEN_MAP: dict[str, str] = {
    "A": "A",
    "B": "B",
    "X": "X",
    "Y": "Y",
    "LB": "LB",
    "RB": "RB",
    "LT": "LT",
    "RT": "RT",
    "BACK": "BACK",
    "START": "START",
    "L3": "L3",
    "R3": "R3",
    "GUIDE": "GUIDE",
    "UP": "DPAD_UP",
    "DOWN": "DPAD_DOWN",
    "LEFT": "DPAD_LEFT",
    "RIGHT": "DPAD_RIGHT",
    "DPAD_UP": "DPAD_UP",
    "DPAD_DOWN": "DPAD_DOWN",
    "DPAD_LEFT": "DPAD_LEFT",
    "DPAD_RIGHT": "DPAD_RIGHT",
}

DS4_BUTTON_KEYS: tuple[str, ...] = (
    "cross",
    "circle",
    "square",
    "triangle",
    "l1",
    "r1",
    "l2_btn",
    "r2_btn",
    "share",
    "options",
    "l3",
    "r3",
    "ps",
    "touchpad",
    "dpad_up",
    "dpad_down",
    "dpad_left",
    "dpad_right",
)

# D-pad hat value (0..7 clockwise starting at N, 8 = neutral)
_DPAD_MAP: dict[int, tuple[bool, bool, bool, bool]] = {
    # (up, down, left, right)
    0: (True, False, False, False),
    1: (True, False, False, True),
    2: (False, False, False, True),
    3: (False, True, False, True),
    4: (False, True, False, False),
    5: (False, True, True, False),
    6: (False, False, True, False),
    7: (True, False, True, False),
}

_HEX_RE = re.compile(r"^#?([0-9a-fA-F]{6})$")
VALID_CURVES = ("linear", "dynamic", "precise")
VALID_GYRO_MODES = ("mouse", "right_stick", "monitor_only")
VALID_GYRO_ACTIVATIONS = ("always", "l2", "r2")
VALID_LIGHTBAR_MODES = ("static", "battery")
MAX_AUTO_PROFILE_RULES = 32
AUTO_PROFILE_CHECK_INTERVAL = 1.5
GAME_RUMBLE_MIN_INTERVAL = 0.025


def _query_process_exe_basename(pid: int) -> str:
    if sys.platform != "win32" or pid <= 0:
        return ""
    try:
        kernel32 = ctypes.windll.kernel32
        PROCESS_QUERY_LIMITED_INFORMATION = 0x1000
        handle = kernel32.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, False, int(pid))
        if not handle:
            return ""
        try:
            buf_len = ctypes.c_ulong(512)
            buf = ctypes.create_unicode_buffer(buf_len.value)
            if kernel32.QueryFullProcessImageNameW(handle, 0, buf, ctypes.byref(buf_len)):
                path = buf.value.strip()
                if path:
                    return os.path.basename(path)
        finally:
            kernel32.CloseHandle(handle)
    except Exception:
        return ""
    return ""


def get_foreground_exe_name() -> str:
    """Return the basename (e.g. 'game.exe') of the active foreground window process."""
    if sys.platform != "win32":
        return ""
    try:
        user32 = ctypes.windll.user32
        hwnd = user32.GetForegroundWindow()
        if not hwnd:
            return ""
        pid = ctypes.c_ulong(0)
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
        return _query_process_exe_basename(int(pid.value))
    except Exception:
        return ""


def list_running_app_exes() -> list[str]:
    """Return sorted unique .exe basenames of visible top-level windows."""
    if sys.platform != "win32":
        return []
    found: set[str] = set()
    try:
        user32 = ctypes.windll.user32
        WNDENUMPROC = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)

        def _cb(hwnd: int, _lparam: int) -> bool:
            try:
                if not user32.IsWindowVisible(hwnd):
                    return True
                length = user32.GetWindowTextLengthW(hwnd)
                if length <= 0:
                    return True
                pid = ctypes.c_ulong(0)
                user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
                exe = _query_process_exe_basename(int(pid.value))
                if exe and exe.lower().endswith(".exe"):
                    found.add(exe)
            except Exception:
                pass
            return True

        cb_ref = WNDENUMPROC(_cb)
        user32.EnumWindows(cb_ref, 0)
    except Exception:
        return []
    return sorted(found, key=lambda s: s.lower())


class _ShortcutController:
    """Edge-triggered <Button> + PS quick-action shortcut detector.

    Supports holding the action button first and pressing PS second
    (Touchpad + PS, L1 + PS, R1 + PS, Options + PS) as well as simultaneous
    presses, suppressing the GUIDE output while a combo is active.
    """

    _COMBOS: tuple[tuple[str, str], ...] = (
        ("touchpad", "toggle_touchpad"),
        ("l1", "prev_profile"),
        ("r1", "next_profile"),
        ("options", "toggle_gyro"),
    )

    def __init__(self) -> None:
        self._prev_combo: dict[str, bool] = {key: False for key, _ in self._COMBOS}
        self._ps_combo_used = False

    def reset(self) -> None:
        for key, _ in self._COMBOS:
            self._prev_combo[key] = False
        self._ps_combo_used = False

    def step(self, snap: "DS4StateSnapshot", enabled: bool) -> tuple[list[str], bool]:
        """Return (triggered_actions, suppress_guide_button)."""
        if not enabled:
            self.reset()
            return [], False
        buttons = snap.buttons
        if not buttons.get("ps"):
            self.reset()
            return [], False

        triggered: list[str] = []
        any_combo_held = False
        for key, action in self._COMBOS:
            pressed = bool(buttons.get(key))
            if pressed:
                any_combo_held = True
                if not self._prev_combo.get(key):
                    triggered.append(action)
            self._prev_combo[key] = pressed

        if any_combo_held:
            self._ps_combo_used = True
        return triggered, self._ps_combo_used


class _WinMouseInjector:
    """Windows SendInput mouse injector for DS4 touchpad/gyro mouse emulation."""

    _INPUT_MOUSE = 0
    _MOUSEEVENTF_MOVE = 0x0001
    _MOUSEEVENTF_LEFTDOWN = 0x0002
    _MOUSEEVENTF_LEFTUP = 0x0004
    _MOUSEEVENTF_RIGHTDOWN = 0x0008
    _MOUSEEVENTF_RIGHTUP = 0x0010
    _MOUSEEVENTF_WHEEL = 0x0800

    def __init__(self) -> None:
        self._user32: Any = None
        self._input_type: Any = None
        self._mi_type: Any = None
        self._union_type: Any = None
        if sys.platform != "win32":
            return
        try:
            class _MOUSEINPUT(ctypes.Structure):
                _fields_ = [
                    ("dx", ctypes.c_long),
                    ("dy", ctypes.c_long),
                    ("mouseData", ctypes.c_ulong),
                    ("dwFlags", ctypes.c_ulong),
                    ("time", ctypes.c_ulong),
                    ("dwExtraInfo", ctypes.POINTER(ctypes.c_ulong)),
                ]

            class _INPUT_UNION(ctypes.Union):
                _fields_ = [("mi", _MOUSEINPUT)]

            class _INPUT(ctypes.Structure):
                _fields_ = [("type", ctypes.c_ulong), ("u", _INPUT_UNION)]

            self._user32 = ctypes.windll.user32
            self._input_type = _INPUT
            self._mi_type = _MOUSEINPUT
            self._union_type = _INPUT_UNION
        except Exception:
            self._user32 = None

    def _send(self, flags: int, dx: int = 0, dy: int = 0, mouse_data: int = 0) -> None:
        if self._user32 is None or self._input_type is None:
            return
        try:
            mi = self._mi_type(dx, dy, mouse_data & 0xFFFFFFFF, flags, 0, None)
            inp = self._input_type(self._INPUT_MOUSE, self._union_type(mi=mi))
            self._user32.SendInput(1, ctypes.byref(inp), ctypes.sizeof(inp))
        except Exception:
            pass

    def move(self, dx: int, dy: int) -> None:
        if dx or dy:
            self._send(self._MOUSEEVENTF_MOVE, dx=int(dx), dy=int(dy))

    def left_down(self) -> None:
        self._send(self._MOUSEEVENTF_LEFTDOWN)

    def left_up(self) -> None:
        self._send(self._MOUSEEVENTF_LEFTUP)

    def left_click(self) -> None:
        self.left_down()
        self.left_up()

    def right_down(self) -> None:
        self._send(self._MOUSEEVENTF_RIGHTDOWN)

    def right_up(self) -> None:
        self._send(self._MOUSEEVENTF_RIGHTUP)

    def right_click(self) -> None:
        self.right_down()
        self.right_up()

    def scroll(self, delta: int) -> None:
        if delta:
            self._send(self._MOUSEEVENTF_WHEEL, mouse_data=int(delta))


class _TouchpadMouseController:
    """Turns DS4 capacitive touchpad reports into laptop-style mouse/trackpad actions."""

    def __init__(self, mouse: Any) -> None:
        self._mouse = mouse
        self._prev_f1: tuple[int, int, int] | None = None  # (id, x, y)
        self._prev_scroll_y: float | None = None
        self._rem_x = 0.0
        self._rem_y = 0.0
        self._rem_scroll = 0.0
        self._tap_active = False
        self._tap_start = 0.0
        self._tap_travel = 0.0
        self._tap_max_fingers = 0
        self._phys_btn_held: str | None = None  # "left" | "right" | None

    def reset(self) -> None:
        if self._phys_btn_held == "left":
            self._mouse.left_up()
        elif self._phys_btn_held == "right":
            self._mouse.right_up()
        self._phys_btn_held = None
        self._prev_f1 = None
        self._prev_scroll_y = None
        self._rem_x = 0.0
        self._rem_y = 0.0
        self._rem_scroll = 0.0
        self._tap_active = False
        self._tap_travel = 0.0
        self._tap_max_fingers = 0

    def update(self, snap: "DS4StateSnapshot", config: "DS4Config", now: float | None = None) -> None:
        t = time.monotonic() if now is None else now
        f1, f2 = snap.touches
        f1_active = bool(f1.get("active"))
        f2_active = bool(f2.get("active"))
        count = int(f1_active) + int(f2_active)
        clicked = bool(snap.buttons.get("touchpad"))

        # Physical touchpad click (supports left click/drag and right-corner or 2-finger right click).
        if clicked and self._phys_btn_held is None:
            if count >= 2 or (f1_active and float(f1.get("nx", 0.0)) >= 0.70):
                self._mouse.right_down()
                self._phys_btn_held = "right"
            else:
                self._mouse.left_down()
                self._phys_btn_held = "left"
            self._tap_active = False
        elif not clicked and self._phys_btn_held is not None:
            if self._phys_btn_held == "right":
                self._mouse.right_up()
            else:
                self._mouse.left_up()
            self._phys_btn_held = None

        # Track tap start/max fingers/end.
        if count > 0 and not self._tap_active:
            self._tap_active = True
            self._tap_start = t
            self._tap_travel = 0.0
            self._tap_max_fingers = count
        elif count > 0 and self._tap_active:
            if count > self._tap_max_fingers:
                self._tap_max_fingers = count
        elif count == 0 and self._tap_active:
            dt = t - self._tap_start
            if config.touchpad_tap_click and self._phys_btn_held is None and self._tap_travel < 35.0:
                if self._tap_max_fingers >= 2 and dt <= 0.28:
                    self._mouse.right_click()
                elif self._tap_max_fingers == 1 and dt <= 0.24:
                    self._mouse.left_click()
            self._tap_active = False
            self._tap_travel = 0.0
            self._tap_max_fingers = 0

        # Two-finger vertical scrolling.
        if count >= 2:
            self._prev_f1 = None
            avg_y = (float(f1.get("y", 0)) + float(f2.get("y", 0))) * 0.5
            if config.touchpad_scroll_enabled and self._prev_scroll_y is not None:
                dy = avg_y - self._prev_scroll_y
                if abs(dy) > 1.0:
                    self._tap_travel += abs(dy)
                    # Match Windows precision trackpad: swipe up (dy < 0) scrolls page down (< 0).
                    self._rem_scroll += dy * config.touchpad_sensitivity * 2.2
                    notches = int(self._rem_scroll)
                    if abs(notches) >= 12:
                        self._mouse.scroll(notches)
                        self._rem_scroll -= notches
            self._prev_scroll_y = avg_y
            return

        self._prev_scroll_y = None

        # One-finger cursor movement.
        if f1_active:
            fid = int(f1.get("id", 0))
            fx = int(f1.get("x", 0))
            fy = int(f1.get("y", 0))
            if self._prev_f1 is not None and self._prev_f1[0] == fid:
                dx = fx - self._prev_f1[1]
                dy = fy - self._prev_f1[2]
                if abs(dx) > 1 or abs(dy) > 1:
                    self._tap_travel += math.hypot(dx, dy)
                    scale = config.touchpad_sensitivity * 0.65
                    self._rem_x += dx * scale
                    self._rem_y += dy * scale
                    ix = int(self._rem_x)
                    iy = int(self._rem_y)
                    if ix or iy:
                        self._mouse.move(ix, iy)
                        self._rem_x -= ix
                        self._rem_y -= iy
            self._prev_f1 = (fid, fx, fy)
        else:
            self._prev_f1 = None


class _GyroController:
    """Handles DS4 gyroscope zero-bias calibration and mouse / right-stick output."""

    def __init__(self, mouse: Any) -> None:
        self._mouse = mouse
        self._bias = (0.0, 0.0, 0.0)
        self._rem_x = 0.0
        self._rem_y = 0.0

    @property
    def bias(self) -> tuple[float, float, float]:
        return self._bias

    def load_from_config(self, config: "DS4Config") -> None:
        self._bias = (float(config.gyro_bias_x), float(config.gyro_bias_y), float(config.gyro_bias_z))

    def calibrate_zero(self, gyro: tuple[int, int, int]) -> list[float]:
        self._bias = (float(gyro[0]), float(gyro[1]), float(gyro[2]))
        self._rem_x = 0.0
        self._rem_y = 0.0
        return [round(self._bias[0], 1), round(self._bias[1], 1), round(self._bias[2], 1)]

    def reset(self) -> None:
        self._rem_x = 0.0
        self._rem_y = 0.0

    def update(self, snap: "DS4StateSnapshot", config: "DS4Config") -> tuple[float, float]:
        """Process one sample; returns (stick_dx, stick_dy) offset for Virtual Xbox 360."""
        if not config.gyro_enabled or config.gyro_mode == "monitor_only":
            self.reset()
            return 0.0, 0.0

        act = config.gyro_activation
        if act == "l2" and snap.lt <= 0.25:
            self.reset()
            return 0.0, 0.0
        if act == "r2" and snap.rt <= 0.25:
            self.reset()
            return 0.0, 0.0

        gx = snap.gyro[0] - self._bias[0]
        gy = snap.gyro[1] - self._bias[1]
        # Deadband to suppress resting MEMS sensor noise.
        deadband = float(config.gyro_deadband)
        if abs(gx) < deadband:
            gx = 0.0
        if abs(gy) < deadband:
            gy = 0.0

        if config.gyro_mode == "mouse":
            scale = config.gyro_sensitivity * 0.015
            # DS4 yaw (gy) -> screen X; pitch (gx) -> screen Y.
            self._rem_x += (-gy) * scale
            self._rem_y += (-gx) * scale
            ix = int(self._rem_x)
            iy = int(self._rem_y)
            if ix or iy:
                self._mouse.move(ix, iy)
                self._rem_x -= ix
                self._rem_y -= iy
            return 0.0, 0.0

        if config.gyro_mode == "right_stick":
            scale = config.gyro_sensitivity / 4000.0
            sx = _clamp((-gy) * scale, -1.0, 1.0)
            sy = _clamp(gx * scale, -1.0, 1.0)
            return sx, sy

        return 0.0, 0.0


def compute_gyro_calibration(
    samples: list[tuple[int, int, int, float, float]],
) -> dict[str, Any]:
    """Compute gyro zero-bias, noise deadband, and tilt level offsets from stationary samples."""
    n = len(samples)
    if n < 10:
        raise ValueError("Not enough gyroscope samples collected.")
    bx = sum(s[0] for s in samples) / n
    by = sum(s[1] for s in samples) / n
    bz = sum(s[2] for s in samples) / n
    p_off = sum(s[3] for s in samples) / n
    r_off = sum(s[4] for s in samples) / n

    max_dev = 0.0
    sq_sum = 0.0
    for gx, gy, gz, _p, _r in samples:
        dx = gx - bx
        dy = gy - by
        dz = gz - bz
        max_dev = max(max_dev, abs(dx), abs(dy), abs(dz))
        sq_sum += dx * dx + dy * dy + dz * dz

    if max_dev > 600.0:
        raise ValueError(
            "Controller bergerak saat kalibrasi. Letakkan diam di permukaan datar lalu coba lagi."
        )

    rms_noise = math.sqrt(sq_sum / (n * 3.0))
    deadband = int(_clamp(round(max_dev * 1.4), 15.0, 150.0))
    return {
        "bias": [round(bx, 1), round(by, 1), round(bz, 1)],
        "deadband": deadband,
        "noise": round(rms_noise, 1),
        "pitch_offset": round(p_off, 2),
        "roll_offset": round(r_off, 2),
        "samples": n,
    }


def _empty_buttons() -> dict[str, bool]:
    return {name: False for name in DS4_BUTTON_KEYS}


def _empty_touches() -> tuple[dict[str, Any], dict[str, Any]]:
    return (
        {"active": False, "id": 0, "x": 0, "y": 0, "nx": 0.0, "ny": 0.0},
        {"active": False, "id": 0, "x": 0, "y": 0, "nx": 0.0, "ny": 0.0},
    )


def _decode_touch_finger(raw: bytes | bytearray, start: int) -> dict[str, Any]:
    b0, b1, b2, b3 = raw[start], raw[start + 1], raw[start + 2], raw[start + 3]
    active = (b0 & 0x80) == 0
    finger_id = b0 & 0x7F
    if not active:
        return {"active": False, "id": finger_id, "x": 0, "y": 0, "nx": 0.0, "ny": 0.0}
    x = int(_clamp(b1 | ((b2 & 0x0F) << 8), 0, DS4_TOUCH_MAX_X))
    y = int(_clamp(((b2 & 0xF0) >> 4) | (b3 << 4), 0, DS4_TOUCH_MAX_Y))
    return {
        "active": True,
        "id": finger_id,
        "x": x,
        "y": y,
        "nx": round(x / float(DS4_TOUCH_MAX_X), 4),
        "ny": round(y / float(DS4_TOUCH_MAX_Y), 4),
    }


def _clamp(value: float, lo: float, hi: float) -> float:
    return lo if value < lo else (hi if value > hi else value)


def parse_hex_color(hex_color: str, fallback: tuple[int, int, int] = (0, 112, 209)) -> tuple[int, int, int]:
    """Parse '#RRGGBB' or 'RRGGBB' into (r, g, b) ints 0..255."""
    match = _HEX_RE.match((hex_color or "").strip())
    if not match:
        return fallback
    raw = match.group(1)
    return int(raw[0:2], 16), int(raw[2:4], 16), int(raw[4:6], 16)


def normalize_hex_color(hex_color: str, fallback: str = "#0070D1") -> str:
    match = _HEX_RE.match((hex_color or "").strip())
    if not match:
        return fallback
    return f"#{match.group(1).upper()}"


def apply_stick_response(
    x: float,
    y: float,
    inner_deadzone: float = 0.05,
    outer_deadzone: float = 0.98,
    curve: str = "linear",
    invert_x: bool = False,
    invert_y: bool = False,
) -> tuple[float, float]:
    """Apply radial deadzone, outer clamp, response curve, and axis inversion."""
    if invert_x:
        x = -x
    if invert_y:
        y = -y

    inner = _clamp(float(inner_deadzone), 0.0, 0.5)
    outer = _clamp(float(outer_deadzone), max(inner + 0.05, 0.5), 1.0)

    mag = math.hypot(x, y)
    if mag <= inner or mag <= 1e-6:
        return 0.0, 0.0

    norm = _clamp((mag - inner) / max(outer - inner, 1e-6), 0.0, 1.0)
    if curve == "dynamic":
        # Faster ramp in mid-range for responsive turns.
        curved = math.sqrt(norm)
    elif curve == "precise":
        # Gentler ramp near center for fine aim.
        curved = norm * norm
    else:
        curved = norm

    scale = curved / mag
    return _clamp(x * scale, -1.0, 1.0), _clamp(y * scale, -1.0, 1.0)


def apply_trigger_deadzone(value: float, deadzone: float = 0.02) -> float:
    dz = _clamp(float(deadzone), 0.0, 0.5)
    v = _clamp(float(value), 0.0, 1.0)
    if v <= dz:
        return 0.0
    return _clamp((v - dz) / max(1.0 - dz, 1e-6), 0.0, 1.0)


def compute_calibrated_sticks_triggers(
    snap: "DS4StateSnapshot", config: "DS4Config"
) -> tuple[float, float, float, float, float, float]:
    """Return calibrated (lx, ly, rx, ry, lt, rt) matching the Virtual Xbox 360 output."""
    lx, ly = apply_stick_response(
        snap.lx,
        snap.ly,
        inner_deadzone=config.left_inner_deadzone,
        outer_deadzone=config.left_outer_deadzone,
        curve=config.stick_curve,
        invert_x=config.invert_lx,
        invert_y=config.invert_ly,
    )
    rx, ry = apply_stick_response(
        snap.rx,
        snap.ry,
        inner_deadzone=config.right_inner_deadzone,
        outer_deadzone=config.right_outer_deadzone,
        curve=config.stick_curve,
        invert_x=config.invert_rx,
        invert_y=config.invert_ry,
    )
    lt = apply_trigger_deadzone(snap.lt, config.trigger_deadzone)
    rt = apply_trigger_deadzone(snap.rt, config.trigger_deadzone)
    if config.hair_trigger_enabled:
        thr = _clamp(float(config.hair_trigger_threshold), 0.05, 0.80)
        if lt >= thr:
            lt = 1.0
        if rt >= thr:
            rt = 1.0
    return lx, ly, rx, ry, lt, rt


@dataclass
class DS4Config:
    left_inner_deadzone: float = 0.05
    left_outer_deadzone: float = 0.98
    right_inner_deadzone: float = 0.05
    right_outer_deadzone: float = 0.98
    stick_curve: str = "linear"  # "linear" | "dynamic" | "precise"
    invert_lx: bool = False
    invert_ly: bool = False
    invert_rx: bool = False
    invert_ry: bool = False
    trigger_deadzone: float = 0.02
    lightbar_hex: str = "#0070D1"
    lightbar_brightness: int = 100
    rumble_left_pct: int = 80
    rumble_right_pct: int = 80
    xinput_bridge_enabled: bool = True
    touchpad_mouse_enabled: bool = False
    touchpad_sensitivity: float = 1.2
    touchpad_tap_click: bool = True
    touchpad_scroll_enabled: bool = True
    gyro_enabled: bool = False
    gyro_mode: str = "mouse"  # "mouse" | "right_stick" | "monitor_only"
    gyro_sensitivity: float = 1.0
    gyro_activation: str = "l2"  # "always" | "l2" | "r2"
    gyro_bias_x: float = 0.0
    gyro_bias_y: float = 0.0
    gyro_bias_z: float = 0.0
    gyro_deadband: int = 35
    gyro_pitch_offset: float = 0.0
    gyro_roll_offset: float = 0.0
    button_remaps: dict[str, str] = field(default_factory=dict)
    macros: list[dict[str, Any]] = field(default_factory=list)
    rumble_passthrough_enabled: bool = True
    lightbar_mode: str = "static"  # "static" | "battery"
    lightbar_low_battery_flash: bool = True
    shortcuts_enabled: bool = True
    hair_trigger_enabled: bool = False
    hair_trigger_threshold: float = 0.15
    turbo_enabled: bool = False
    turbo_buttons: list[str] = field(default_factory=list)
    turbo_rate_hz: int = 12
    auto_profile_enabled: bool = False
    auto_profile_rules: list[dict[str, str]] = field(default_factory=list)
    auto_profile_default: str = ""

    def sanitized(self) -> "DS4Config":
        curve = self.stick_curve if self.stick_curve in VALID_CURVES else "linear"
        g_mode = self.gyro_mode if self.gyro_mode in VALID_GYRO_MODES else "mouse"
        g_act = self.gyro_activation if self.gyro_activation in VALID_GYRO_ACTIVATIONS else "l2"
        lb_mode = self.lightbar_mode if self.lightbar_mode in VALID_LIGHTBAR_MODES else "static"
        l_in = _clamp(float(self.left_inner_deadzone), 0.0, 0.5)
        l_out = _clamp(float(self.left_outer_deadzone), max(l_in + 0.05, 0.5), 1.0)
        r_in = _clamp(float(self.right_inner_deadzone), 0.0, 0.5)
        r_out = _clamp(float(self.right_outer_deadzone), max(r_in + 0.05, 0.5), 1.0)

        clean_turbo: list[str] = []
        if isinstance(self.turbo_buttons, (list, tuple, set)):
            seen_tb: set[str] = set()
            for item in self.turbo_buttons:
                key = str(item).strip().lower()
                if key in DS4_REMAP_KEYS and key not in seen_tb:
                    seen_tb.add(key)
                    clean_turbo.append(key)

        clean_auto_rules: list[dict[str, str]] = []
        if isinstance(self.auto_profile_rules, list):
            seen_exe: set[str] = set()
            for rule in self.auto_profile_rules:
                if not isinstance(rule, dict):
                    continue
                exe = os.path.basename(str(rule.get("exe", "")).strip())
                prof = str(rule.get("profile", "")).strip()
                if not exe or not prof:
                    continue
                exe_key = exe.lower()
                if exe_key in seen_exe:
                    continue
                seen_exe.add(exe_key)
                clean_auto_rules.append({"exe": exe[:120], "profile": prof[:120]})
                if len(clean_auto_rules) >= MAX_AUTO_PROFILE_RULES:
                    break

        clean_remaps: dict[str, str] = {}
        if isinstance(self.button_remaps, dict):
            for k, v in self.button_remaps.items():
                key = str(k).strip().lower()
                val = str(v).strip().upper()
                if key in DS4_REMAP_KEYS and val in VALID_X360_TARGETS:
                    if val != DS4_DEFAULT_X360_MAP[key]:
                        clean_remaps[key] = val

        clean_macros: list[dict[str, Any]] = []
        if isinstance(self.macros, list):
            seen_slots: set[int] = set()
            for item in self.macros:
                if not isinstance(item, dict):
                    continue
                try:
                    slot = int(item.get("slot", 0))
                except (TypeError, ValueError):
                    continue
                if not 1 <= slot <= 4 or slot in seen_slots:
                    continue
                seen_slots.add(slot)
                trig = str(item.get("trigger", "touchpad")).strip().lower()
                if trig not in DS4_REMAP_KEYS:
                    trig = "touchpad"
                seq = str(item.get("sequence", "")).strip()[:300]
                try:
                    loop_ms = int(item.get("loop_ms", 0))
                except (TypeError, ValueError):
                    loop_ms = 0
                loop_ms = int(_clamp(float(loop_ms), 0.0, 60000.0))
                clean_macros.append(
                    {
                        "slot": slot,
                        "enabled": bool(item.get("enabled", False)),
                        "trigger": trig,
                        "sequence": seq,
                        "loop_ms": loop_ms,
                    }
                )
            clean_macros.sort(key=lambda m: m["slot"])

        return DS4Config(
            left_inner_deadzone=round(l_in, 4),
            left_outer_deadzone=round(l_out, 4),
            right_inner_deadzone=round(r_in, 4),
            right_outer_deadzone=round(r_out, 4),
            stick_curve=curve,
            invert_lx=bool(self.invert_lx),
            invert_ly=bool(self.invert_ly),
            invert_rx=bool(self.invert_rx),
            invert_ry=bool(self.invert_ry),
            trigger_deadzone=round(_clamp(float(self.trigger_deadzone), 0.0, 0.5), 4),
            lightbar_hex=normalize_hex_color(self.lightbar_hex),
            lightbar_brightness=int(_clamp(float(self.lightbar_brightness), 0.0, 100.0)),
            rumble_left_pct=int(_clamp(float(self.rumble_left_pct), 0.0, 100.0)),
            rumble_right_pct=int(_clamp(float(self.rumble_right_pct), 0.0, 100.0)),
            xinput_bridge_enabled=bool(self.xinput_bridge_enabled),
            touchpad_mouse_enabled=bool(self.touchpad_mouse_enabled),
            touchpad_sensitivity=round(_clamp(float(self.touchpad_sensitivity), 0.3, 3.0), 2),
            touchpad_tap_click=bool(self.touchpad_tap_click),
            touchpad_scroll_enabled=bool(self.touchpad_scroll_enabled),
            gyro_enabled=bool(self.gyro_enabled),
            gyro_mode=g_mode,
            gyro_sensitivity=round(_clamp(float(self.gyro_sensitivity), 0.2, 3.0), 2),
            gyro_activation=g_act,
            gyro_bias_x=round(_clamp(float(self.gyro_bias_x), -5000.0, 5000.0), 1),
            gyro_bias_y=round(_clamp(float(self.gyro_bias_y), -5000.0, 5000.0), 1),
            gyro_bias_z=round(_clamp(float(self.gyro_bias_z), -5000.0, 5000.0), 1),
            gyro_deadband=int(_clamp(float(self.gyro_deadband), 10.0, 200.0)),
            gyro_pitch_offset=round(_clamp(float(self.gyro_pitch_offset), -45.0, 45.0), 2),
            gyro_roll_offset=round(_clamp(float(self.gyro_roll_offset), -45.0, 45.0), 2),
            button_remaps=clean_remaps,
            macros=clean_macros,
            rumble_passthrough_enabled=bool(self.rumble_passthrough_enabled),
            lightbar_mode=lb_mode,
            lightbar_low_battery_flash=bool(self.lightbar_low_battery_flash),
            shortcuts_enabled=bool(self.shortcuts_enabled),
            hair_trigger_enabled=bool(self.hair_trigger_enabled),
            hair_trigger_threshold=round(_clamp(float(self.hair_trigger_threshold), 0.05, 0.80), 4),
            turbo_enabled=bool(self.turbo_enabled),
            turbo_buttons=clean_turbo,
            turbo_rate_hz=int(_clamp(float(self.turbo_rate_hz), 2.0, 25.0)),
            auto_profile_enabled=bool(self.auto_profile_enabled),
            auto_profile_rules=clean_auto_rules,
            auto_profile_default=str(self.auto_profile_default or "").strip()[:120],
        )

    def apply_patch(self, patch: dict[str, Any]) -> "DS4Config":
        data = asdict(self)
        for key in data:
            if key in patch:
                data[key] = patch[key]
        return DS4Config(**data).sanitized()

    @classmethod
    def load(cls, path: Path | None = None) -> "DS4Config":
        target = path or DS4_CONFIG_FILE
        if not target.exists():
            return cls()
        try:
            raw = json.loads(target.read_text(encoding="utf-8"))
            if not isinstance(raw, dict):
                return cls()
            defaults = asdict(cls())
            for key in defaults:
                if key in raw:
                    defaults[key] = raw[key]
            return cls(**defaults).sanitized()
        except Exception:
            return cls()

    def save(self, path: Path | None = None) -> None:
        target = path or DS4_CONFIG_FILE
        clean = self.sanitized()
        target.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp_name = tempfile.mkstemp(dir=str(target.parent), suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as fh:
                fh.write(json.dumps(asdict(clean), indent=2))
            os.replace(tmp_name, target)
        except BaseException:
            try:
                os.unlink(tmp_name)
            except OSError:
                pass
            raise


@dataclass(frozen=True)
class DS4StateSnapshot:
    connected: bool = False
    connection_type: str = "none"  # "none" | "usb" | "bluetooth"
    product_name: str = ""
    battery_pct: int = 0
    charging: bool = False
    lx: float = 0.0
    ly: float = 0.0
    rx: float = 0.0
    ry: float = 0.0
    lt: float = 0.0
    rt: float = 0.0
    buttons: dict[str, bool] = field(default_factory=_empty_buttons)
    gyro: tuple[int, int, int] = (0, 0, 0)
    accel: tuple[int, int, int] = (0, 0, 0)
    pitch_deg: float = 0.0
    roll_deg: float = 0.0
    touches: tuple[dict[str, Any], dict[str, Any]] = field(default_factory=_empty_touches)
    timestamp: float = 0.0


def _norm_stick_byte(raw: int, invert: bool = False) -> float:
    val = (raw - 127.5) / 127.5
    if invert:
        val = -val
    return _clamp(val, -1.0, 1.0)


def parse_ds4_report(
    data: bytes | bytearray,
    expected_conn_type: str | None = None,
) -> DS4StateSnapshot | None:
    """Parse a DS4 USB (0x01, 64-byte) or Bluetooth (0x11, 78-byte) input report.

    Stick Y axes are normalized so +1.0 is UP and -1.0 is DOWN (matching XInput).
    When a Bluetooth DS4 is still in basic HID mode (sending 0x01 reports, which
    Windows hidapi zero-pads to 547 bytes), pass expected_conn_type="bluetooth"
    so connection_type stays "bluetooth" and zero-padded bytes are not misread
    as a 5% battery level.
    """
    if not data:
        return None
    report_id = data[0]
    is_bt_basic = False
    if report_id == 0x01 and len(data) >= 10:
        offset = 0
        if expected_conn_type == "bluetooth":
            conn_type = "bluetooth"
            is_bt_basic = True
        else:
            conn_type = "usb"
    elif report_id == 0x11 and len(data) >= 12:
        offset = 2
        conn_type = "bluetooth"
    else:
        return None

    lx = _norm_stick_byte(data[1 + offset], invert=False)
    ly = _norm_stick_byte(data[2 + offset], invert=True)
    rx = _norm_stick_byte(data[3 + offset], invert=False)
    ry = _norm_stick_byte(data[4 + offset], invert=True)

    b0 = data[5 + offset]
    b1 = data[6 + offset]
    b2 = data[7 + offset]
    lt = _clamp(data[8 + offset] / 255.0, 0.0, 1.0)
    rt = _clamp(data[9 + offset] / 255.0, 0.0, 1.0)

    dpad_val = b0 & 0x0F
    up, down, left, right = _DPAD_MAP.get(dpad_val, (False, False, False, False))

    buttons = {
        "square": bool(b0 & 0x10),
        "cross": bool(b0 & 0x20),
        "circle": bool(b0 & 0x40),
        "triangle": bool(b0 & 0x80),
        "l1": bool(b1 & 0x01),
        "r1": bool(b1 & 0x02),
        "l2_btn": bool(b1 & 0x04),
        "r2_btn": bool(b1 & 0x08),
        "share": bool(b1 & 0x10),
        "options": bool(b1 & 0x20),
        "l3": bool(b1 & 0x40),
        "r3": bool(b1 & 0x80),
        "ps": bool(b2 & 0x01),
        "touchpad": bool(b2 & 0x02),
        "dpad_up": up,
        "dpad_down": down,
        "dpad_left": left,
        "dpad_right": right,
    }

    battery_idx = 30 + offset
    battery_pct = 0
    charging = False
    if not is_bt_basic and len(data) > battery_idx:
        raw_bat = data[battery_idx]
        charging = bool(raw_bat & 0x10)
        level = raw_bat & 0x0F
        if charging:
            battery_pct = 100 if level >= 10 else min(100, level * 10)
        else:
            battery_pct = 100 if level >= 9 else min(100, level * 10 + 5)

    gyro = (0, 0, 0)
    accel = (0, 0, 0)
    pitch_deg = 0.0
    roll_deg = 0.0
    if not is_bt_basic and len(data) >= 25 + offset:
        gx, gy, gz, ax, ay, az = struct.unpack_from("<hhhhhh", data, 13 + offset)
        gyro = (gx, gy, gz)
        accel = (ax, ay, az)
        if ax or ay or az:
            pitch_deg = math.degrees(math.atan2(az, math.hypot(ax, ay)))
        if ax or ay:
            roll_deg = math.degrees(math.atan2(-ax, ay))

    touches = _empty_touches()
    if not is_bt_basic and len(data) >= 43 + offset:
        touches = (
            _decode_touch_finger(data, 35 + offset),
            _decode_touch_finger(data, 39 + offset),
        )

    return DS4StateSnapshot(
        connected=True,
        connection_type=conn_type,
        battery_pct=battery_pct,
        charging=charging,
        lx=lx,
        ly=ly,
        rx=rx,
        ry=ry,
        lt=lt,
        rt=rt,
        buttons=buttons,
        gyro=gyro,
        accel=accel,
        pitch_deg=pitch_deg,
        roll_deg=roll_deg,
        touches=touches,
        timestamp=time.perf_counter(),
    )


def compute_effective_lightbar(
    config: DS4Config,
    battery_pct: int,
    charging: bool,
) -> tuple[int, int, int, int, int, int]:
    """Return (r, g, b, brightness, flash_on, flash_off) for the current DS4 state."""
    if config.lightbar_mode == "battery":
        if charging:
            hex_color = "#22C55E" if battery_pct >= 100 else "#F59E0B"
        elif battery_pct >= 60:
            hex_color = "#22C55E"
        elif battery_pct >= 25:
            hex_color = "#F59E0B"
        else:
            hex_color = "#EF4444"
    else:
        hex_color = config.lightbar_hex

    r, g, b = parse_hex_color(hex_color)
    brightness = int(_clamp(float(config.lightbar_brightness), 0.0, 100.0))
    if config.lightbar_low_battery_flash and not charging and 0 < battery_pct <= 15:
        flash_on, flash_off = 50, 50
    else:
        flash_on, flash_off = 0, 0
    return r, g, b, brightness, flash_on, flash_off


def build_ds4_output_report(
    connection_type: str,
    r: int = 0,
    g: int = 112,
    b: int = 209,
    brightness: int = 100,
    rumble_left_pct: int = 0,
    rumble_right_pct: int = 0,
    flash_on: int = 0,
    flash_off: int = 0,
) -> bytes:
    """Build a DS4 output report for USB (0x05, 32B) or Bluetooth (0x11, 78B + CRC-32)."""
    scale = _clamp(float(brightness) / 100.0, 0.0, 1.0)
    rc = int(_clamp(round(r * scale), 0, 255))
    gc = int(_clamp(round(g * scale), 0, 255))
    bc = int(_clamp(round(b * scale), 0, 255))
    rum_l = int(_clamp(round(rumble_left_pct * 255 / 100.0), 0, 255))
    rum_r = int(_clamp(round(rumble_right_pct * 255 / 100.0), 0, 255))
    f_on = int(_clamp(round(flash_on), 0, 255))
    f_off = int(_clamp(round(flash_off), 0, 255))

    if connection_type == "bluetooth":
        buf = bytearray(78)
        buf[0] = 0x11
        buf[1] = 0xC0
        buf[2] = 0x00
        buf[3] = 0x07  # enable rumble, lightbar, flash
        buf[4] = 0x00
        buf[5] = 0x00
        buf[6] = rum_r  # weak/right motor
        buf[7] = rum_l  # strong/left motor
        buf[8] = rc
        buf[9] = gc
        buf[10] = bc
        buf[11] = f_on
        buf[12] = f_off
        crc = zlib.crc32(b"\xA2" + bytes(buf[:74])) & 0xFFFFFFFF
        struct.pack_into("<I", buf, 74, crc)
        return bytes(buf)

    buf = bytearray(32)
    buf[0] = 0x05
    buf[1] = 0x07  # enable rumble, lightbar, flash
    buf[4] = rum_r
    buf[5] = rum_l
    buf[6] = rc
    buf[7] = gc
    buf[8] = bc
    buf[9] = f_on
    buf[10] = f_off
    return bytes(buf)


def _path_to_id(path: bytes | bytearray | str) -> str:
    if isinstance(path, (bytes, bytearray)):
        return path.decode("utf-8", errors="replace")
    return str(path or "")


def enumerate_ds4_devices() -> list[dict[str, Any]]:
    """Return available DualShock 4 HID device metadata dicts (USB before Bluetooth)."""
    if _hid_mod is None:
        return []
    found: list[dict[str, Any]] = []
    try:
        for dev in _hid_mod.enumerate(DS4_VID):
            pid = int(dev.get("product_id", 0))
            if pid not in DS4_PIDS:
                continue
            path = dev.get("path", b"")
            interface_number = dev.get("interface_number", -1)
            # Detect Bluetooth vs USB from hidapi bus_type or path markers.
            bus_type = dev.get("bus_type", None)
            path_str = path.decode("utf-8", errors="ignore").lower() if isinstance(path, (bytes, bytearray)) else str(path).lower()
            if bus_type == 2 or "00001124" in path_str or "bth" in path_str or "bluetooth" in path_str:
                conn_type = "bluetooth"
            elif bus_type == 1 or interface_number >= 0:
                conn_type = "usb"
            else:
                conn_type = "bluetooth"
            found.append(
                {
                    "id": _path_to_id(path),
                    "path": path,
                    "vendor_id": DS4_VID,
                    "product_id": pid,
                    "product_name": dev.get("product_string") or DS4_PID_NAMES.get(pid, "DualShock 4"),
                    "connection_type": conn_type,
                    "serial": dev.get("serial_number") or "",
                }
            )
    except Exception:
        return []
    found.sort(key=lambda d: (0 if d["connection_type"] == "usb" else 1, d["id"]))
    return found


def _check_vigembus_available() -> bool:
    if _vg_mod is None:
        return False
    try:
        pad = _vg_mod.VX360Gamepad()
        del pad
        return True
    except Exception:
        return False


def parse_ds4_macro_sequence(seq: str) -> list[tuple[frozenset[str], float]]:
    """Parse a comma-separated macro sequence like 'A:50, WAIT:30, B+X:80'."""
    text = (seq or "").strip()
    if not text:
        return []
    steps: list[tuple[frozenset[str], float]] = []
    for raw_step in text.split(","):
        token = raw_step.strip()
        if not token:
            continue
        if ":" in token:
            btn_part, dur_part = token.split(":", 1)
            dur_str = dur_part.strip()
            try:
                dur_ms = float(dur_str)
            except ValueError as exc:
                raise ValueError(f"Durasi makro tidak valid: {dur_str!r}") from exc
        else:
            btn_part = token
            dur_ms = 50.0
        dur_ms = _clamp(dur_ms, 10.0, 5000.0)
        btn_text = btn_part.strip().upper()
        if btn_text == "WAIT":
            steps.append((frozenset(), dur_ms / 1000.0))
            continue
        btns: set[str] = set()
        for part in btn_text.split("+"):
            name = part.strip().upper()
            if not name:
                continue
            mapped = _MACRO_TOKEN_MAP.get(name)
            if mapped is None:
                raise ValueError(f"Token tombol makro tidak dikenal: {name!r}")
            btns.add(mapped)
        if not btns:
            raise ValueError(f"Langkah makro tidak valid: {token!r}")
        steps.append((frozenset(btns), dur_ms / 1000.0))
    return steps


class _MacroRunner:
    """Non-blocking software macro playback state machine for Virtual Xbox 360."""

    def __init__(self) -> None:
        self._prev_triggers: dict[str, bool] = {}
        self._active_slot: int | None = None
        self._steps: list[tuple[frozenset[str], float]] = []
        self._step_idx: int = 0
        self._step_end_at: float = 0.0
        self._trigger_key: str = ""
        self._loop_ms: int = 0
        self._in_loop_pause: bool = False

    @property
    def active_slot(self) -> int | None:
        return self._active_slot

    def reset(self) -> None:
        self._prev_triggers.clear()
        self._active_slot = None
        self._steps = []
        self._step_idx = 0
        self._step_end_at = 0.0
        self._trigger_key = ""
        self._loop_ms = 0
        self._in_loop_pause = False

    def step(
        self,
        snap: DS4StateSnapshot,
        config: DS4Config,
        now: float | None = None,
    ) -> tuple[set[str], float, float]:
        t = time.monotonic() if now is None else now
        buttons = snap.buttons
        out_btns: set[str] = set()
        out_lt = 0.0
        out_rt = 0.0

        if self._active_slot is not None:
            if t >= self._step_end_at:
                if self._in_loop_pause:
                    if buttons.get(self._trigger_key):
                        self._in_loop_pause = False
                        self._step_idx = 0
                        self._step_end_at = t + self._steps[0][1]
                    else:
                        self._active_slot = None
                else:
                    self._step_idx += 1
                    if self._step_idx < len(self._steps):
                        self._step_end_at = t + self._steps[self._step_idx][1]
                    elif self._loop_ms > 0 and buttons.get(self._trigger_key):
                        self._in_loop_pause = True
                        self._step_end_at = t + (self._loop_ms / 1000.0)
                    else:
                        self._active_slot = None

        if self._active_slot is None:
            for m in config.macros:
                if not m.get("enabled"):
                    continue
                trig = str(m.get("trigger", "")).lower()
                if not trig:
                    continue
                pressed = bool(buttons.get(trig))
                was_pressed = bool(self._prev_triggers.get(trig))
                if pressed and not was_pressed:
                    try:
                        parsed = parse_ds4_macro_sequence(str(m.get("sequence", "")))
                    except ValueError:
                        continue
                    if not parsed:
                        continue
                    self._active_slot = int(m.get("slot", 0))
                    self._steps = parsed
                    self._step_idx = 0
                    self._trigger_key = trig
                    self._loop_ms = int(m.get("loop_ms", 0))
                    self._in_loop_pause = False
                    self._step_end_at = t + parsed[0][1]
                    break

        if self._active_slot is not None and not self._in_loop_pause and self._step_idx < len(self._steps):
            step_btns, _dur = self._steps[self._step_idx]
            for bname in step_btns:
                if bname == "LT":
                    out_lt = 1.0
                elif bname == "RT":
                    out_rt = 1.0
                else:
                    out_btns.add(bname)

        self._prev_triggers = {k: bool(buttons.get(k)) for k in DS4_REMAP_KEYS}
        return out_btns, out_lt, out_rt


def compute_ds4_stick_calibration(
    left_rest: list[tuple[float, float]],
    left_samples: list[tuple[float, float]],
    right_rest: list[tuple[float, float]],
    right_samples: list[tuple[float, float]],
    current_left_outer: float = 0.98,
    current_right_outer: float = 0.98,
) -> dict[str, Any]:
    """Compute DS4 left/right deadzones using the shared calibration math."""
    l_res = calibration.compute_stick_calibration(
        "left",
        [(float(x), float(y)) for x, y in left_rest],
        [(float(x), float(y)) for x, y in left_samples],
        current_outer_deadzone=int(round(_clamp(float(current_left_outer), 0.5, 1.0) * 100.0)),
    )
    r_res = calibration.compute_stick_calibration(
        "right",
        [(float(x), float(y)) for x, y in right_rest],
        [(float(x), float(y)) for x, y in right_samples],
        current_outer_deadzone=int(round(_clamp(float(current_right_outer), 0.5, 1.0) * 100.0)),
    )

    def _pack(res: calibration.StickCalibrationResult) -> dict[str, Any]:
        inner = round(_clamp(res.recommended_curve.inner_deadzone / 100.0, 0.02, 0.35), 4)
        outer = round(_clamp(res.recommended_curve.outer_deadzone / 100.0, max(inner + 0.15, 0.70), 1.0), 4)
        return {
            "inner_deadzone": inner,
            "outer_deadzone": outer,
            "sectors_covered": int(res.sectors_covered),
            "circularity_error_pct": round(float(res.raw_circularity_error_pct), 2),
        }

    return {"left": _pack(l_res), "right": _pack(r_res)}


def compute_ds4_trigger_calibration(
    lt_rest: list[float],
    lt_peaks: list[float],
    rt_rest: list[float],
    rt_peaks: list[float],
) -> dict[str, Any]:
    """Compute DS4 trigger deadzone using the shared calibration math."""
    lt_res = calibration.compute_trigger_calibration(
        "LT",
        [float(v) for v in lt_rest],
        [float(v) for v in lt_peaks],
    )
    rt_res = calibration.compute_trigger_calibration(
        "RT",
        [float(v) for v in rt_rest],
        [float(v) for v in rt_peaks],
    )
    raw_dz = max(lt_res.recommended_curve.inner_deadzone, rt_res.recommended_curve.inner_deadzone)
    trig_dz = round(_clamp(raw_dz / 200.0, 0.01, 0.35), 4)
    return {
        "trigger_deadzone": trig_dz,
        "lt": {
            "rest_max": round(float(lt_res.rest_max), 4),
            "max_pull": round(float(lt_res.max_pull), 4),
        },
        "rt": {
            "rest_max": round(float(rt_res.rest_max), 4),
            "max_pull": round(float(rt_res.max_pull), 4),
        },
    }


def load_ds4_profile(path: Path) -> dict[str, Any]:
    """Load and validate a DS4 JSON profile file."""
    target = Path(path)
    if target.stat().st_size > MAX_DS4_PROFILE_BYTES:
        raise ValueError("DS4 profile file exceeds 1 MB limit.")
    raw = json.loads(target.read_text(encoding="utf-8"))
    if not isinstance(raw, dict):
        raise ValueError("DS4 profile must be a JSON object.")
    cfg_raw = raw.get("config")
    if not isinstance(cfg_raw, dict):
        raise ValueError("DS4 profile is missing a valid 'config' object.")
    sanitized_cfg = DS4Config().apply_patch(cfg_raw)
    return {
        "path": str(target),
        "filename": target.name,
        "profile_name": str(raw.get("profile_name") or target.stem).strip() or target.stem,
        "description": str(raw.get("description") or "").strip(),
        "config": asdict(sanitized_cfg),
    }


def list_ds4_profiles(directory: Path | None = None) -> list[dict[str, Any]]:
    target_dir = directory or DS4_PROFILES_DIR
    target_dir.mkdir(parents=True, exist_ok=True)
    items: list[dict[str, Any]] = []
    for path in sorted(target_dir.glob("*.json")):
        try:
            items.append(load_ds4_profile(path))
        except Exception:
            continue
    return items


def save_ds4_profile(
    name: str,
    config: DS4Config,
    description: str = "",
    directory: Path | None = None,
) -> dict[str, Any]:
    clean_name = (name or "").strip()
    if not clean_name:
        raise ValueError("Profile name cannot be empty.")
    base = (directory or DS4_PROFILES_DIR).resolve()
    base.mkdir(parents=True, exist_ok=True)
    stem = _sanitize_name(clean_name)
    target = (base / f"{stem}.json").resolve()
    if not target.is_relative_to(base):
        raise ValueError("Invalid DS4 profile target path.")
    if target.exists():
        try:
            existing = load_ds4_profile(target)
        except Exception:
            existing = None
        if existing is not None and existing["profile_name"] != clean_name:
            suffix = 2
            while True:
                candidate = (base / f"{stem}_{suffix}.json").resolve()
                if not candidate.exists():
                    target = candidate
                    break
                try:
                    if load_ds4_profile(candidate)["profile_name"] == clean_name:
                        target = candidate
                        break
                except Exception:
                    pass
                suffix += 1
    payload = {
        "profile_name": clean_name,
        "description": (description or "").strip(),
        "config": asdict(config.sanitized()),
    }
    _atomic_write_text(target, json.dumps(payload, indent=2))
    return {
        "path": str(target),
        "filename": target.name,
        "profile_name": payload["profile_name"],
        "description": payload["description"],
        "config": payload["config"],
    }


def export_ds4_profile_to_path(profile_dict: dict[str, Any], target_path: Path) -> Path:
    target = Path(target_path).resolve()
    payload = {
        "profile_name": str(profile_dict.get("profile_name") or target.stem).strip() or target.stem,
        "description": str(profile_dict.get("description") or "").strip(),
        "config": asdict(DS4Config().apply_patch(profile_dict.get("config") or {})),
    }
    _atomic_write_text(target, json.dumps(payload, indent=2))
    return target


def compute_effective_x360_state(
    snap: DS4StateSnapshot,
    config: DS4Config,
    gyro_offset: tuple[float, float] = (0.0, 0.0),
    macro_buttons: set[str] | None = None,
    macro_lt: float = 0.0,
    macro_rt: float = 0.0,
    suppress_guide: bool = False,
    now: float | None = None,
) -> dict[str, Any]:
    """Compute effective Virtual Xbox 360 output (calibrated axes, triggers, remaps, turbo, macro)."""
    lx, ly = apply_stick_response(
        snap.lx,
        snap.ly,
        inner_deadzone=config.left_inner_deadzone,
        outer_deadzone=config.left_outer_deadzone,
        curve=config.stick_curve,
        invert_x=config.invert_lx,
        invert_y=config.invert_ly,
    )
    rx, ry = apply_stick_response(
        snap.rx,
        snap.ry,
        inner_deadzone=config.right_inner_deadzone,
        outer_deadzone=config.right_outer_deadzone,
        curve=config.stick_curve,
        invert_x=config.invert_rx,
        invert_y=config.invert_ry,
    )
    if gyro_offset[0] or gyro_offset[1]:
        rx = _clamp(rx + gyro_offset[0], -1.0, 1.0)
        ry = _clamp(ry + gyro_offset[1], -1.0, 1.0)
    lt = apply_trigger_deadzone(snap.lt, config.trigger_deadzone)
    rt = apply_trigger_deadzone(snap.rt, config.trigger_deadzone)
    if config.hair_trigger_enabled:
        if lt >= config.hair_trigger_threshold:
            lt = 1.0
        if rt >= config.hair_trigger_threshold:
            rt = 1.0
    lt = max(lt, _clamp(float(macro_lt), 0.0, 1.0))
    rt = max(rt, _clamp(float(macro_rt), 0.0, 1.0))

    b = snap.buttons
    t = time.monotonic() if now is None else now
    turbo_on = (int(t * max(2, int(config.turbo_rate_hz)) * 2) % 2) == 0
    turbo_set = set(config.turbo_buttons) if config.turbo_enabled else set()

    pressed_targets: set[str] = set()
    remaps = config.button_remaps if isinstance(config.button_remaps, dict) else {}
    for ds4_key in DS4_REMAP_KEYS:
        if b.get(ds4_key):
            if ds4_key in turbo_set and not turbo_on:
                continue
            target = remaps.get(ds4_key, DS4_DEFAULT_X360_MAP[ds4_key])
            if suppress_guide and target == "GUIDE":
                continue
            if target != "NONE" and target in X360_OUTPUT_ORDER:
                pressed_targets.add(target)
    if macro_buttons:
        for target in macro_buttons:
            if target in X360_OUTPUT_ORDER:
                pressed_targets.add(target)

    ordered_buttons = [name for name in X360_OUTPUT_ORDER if name in pressed_targets]
    return {
        "lx": lx,
        "ly": ly,
        "rx": rx,
        "ry": ry,
        "lt": lt,
        "rt": rt,
        "buttons": ordered_buttons,
    }


class _VirtualX360Bridge:
    """Thin wrapper around vgamepad.VX360Gamepad with graceful fallback."""

    def __init__(self, on_rumble: Callable[[int, int], None] | None = None) -> None:
        self._pad: Any = None
        self._last_error: str = ""
        self._on_rumble = on_rumble
        self._notification_cb: Any = None

    @property
    def active(self) -> bool:
        return self._pad is not None

    @property
    def last_error(self) -> str:
        return self._last_error

    def start(self) -> bool:
        if self._pad is not None:
            return True
        if _vg_mod is None:
            self._last_error = "vgamepad package is not installed."
            return False
        try:
            pad = _vg_mod.VX360Gamepad()
            if self._on_rumble is not None and hasattr(pad, "register_notification"):
                def _handle_notification(
                    _client: Any,
                    _target: Any,
                    large_motor: int,
                    small_motor: int,
                    _led_number: int,
                    _user_data: Any,
                ) -> None:
                    if self._on_rumble is None:
                        return
                    left_pct = int(_clamp(round((int(large_motor) * 100.0) / 255.0), 0.0, 100.0))
                    right_pct = int(_clamp(round((int(small_motor) * 100.0) / 255.0), 0.0, 100.0))
                    try:
                        self._on_rumble(left_pct, right_pct)
                    except Exception:
                        pass

                self._notification_cb = _handle_notification
                try:
                    pad.register_notification(callback_function=_handle_notification)
                except Exception:
                    self._notification_cb = None
            self._pad = pad
            self._last_error = ""
            return True
        except Exception as exc:
            self._pad = None
            self._notification_cb = None
            self._last_error = str(exc)
            return False

    def stop(self) -> None:
        if self._pad is not None:
            try:
                self._pad.reset()
                self._pad.update()
            except Exception:
                pass
            self._pad = None
            self._notification_cb = None

    def neutral(self) -> None:
        if self._pad is not None:
            try:
                self._pad.reset()
                self._pad.update()
            except Exception:
                pass

    def update(
        self,
        snap: DS4StateSnapshot,
        config: DS4Config,
        gyro_offset: tuple[float, float] = (0.0, 0.0),
        macro_buttons: set[str] | None = None,
        macro_lt: float = 0.0,
        macro_rt: float = 0.0,
        suppress_guide: bool = False,
        now: float | None = None,
    ) -> None:
        if self._pad is None or _vg_mod is None:
            return
        btn = _vg_mod.XUSB_BUTTON
        eff = compute_effective_x360_state(
            snap,
            config,
            gyro_offset=gyro_offset,
            macro_buttons=macro_buttons,
            macro_lt=macro_lt,
            macro_rt=macro_rt,
            suppress_guide=suppress_guide,
            now=now,
        )

        self._pad.reset()
        x360_lookup = {
            "A": btn.XUSB_GAMEPAD_A,
            "B": btn.XUSB_GAMEPAD_B,
            "X": btn.XUSB_GAMEPAD_X,
            "Y": btn.XUSB_GAMEPAD_Y,
            "LB": btn.XUSB_GAMEPAD_LEFT_SHOULDER,
            "RB": btn.XUSB_GAMEPAD_RIGHT_SHOULDER,
            "BACK": btn.XUSB_GAMEPAD_BACK,
            "START": btn.XUSB_GAMEPAD_START,
            "L3": btn.XUSB_GAMEPAD_LEFT_THUMB,
            "R3": btn.XUSB_GAMEPAD_RIGHT_THUMB,
            "GUIDE": btn.XUSB_GAMEPAD_GUIDE,
            "DPAD_UP": btn.XUSB_GAMEPAD_DPAD_UP,
            "DPAD_DOWN": btn.XUSB_GAMEPAD_DPAD_DOWN,
            "DPAD_LEFT": btn.XUSB_GAMEPAD_DPAD_LEFT,
            "DPAD_RIGHT": btn.XUSB_GAMEPAD_DPAD_RIGHT,
        }
        for target in eff["buttons"]:
            if target in x360_lookup:
                self._pad.press_button(button=x360_lookup[target])

        self._pad.left_trigger_float(value_float=eff["lt"])
        self._pad.right_trigger_float(value_float=eff["rt"])
        self._pad.left_joystick_float(x_value_float=eff["lx"], y_value_float=eff["ly"])
        self._pad.right_joystick_float(x_value_float=eff["rx"], y_value_float=eff["ry"])
        self._pad.update()


class DS4Service:
    """Manages DualShock 4 HID discovery, polling, output reports, config, and XInput bridge."""

    def __init__(self, poll_hz: float = 250.0, config_path: Path | None = None) -> None:
        self._config_path = config_path
        self._config = DS4Config.load(config_path)
        self._interval = 1.0 / max(30.0, poll_hz)
        self._lock = threading.Lock()
        self._io_lock = threading.Lock()
        self._running = False
        self._thread: threading.Thread | None = None
        self._device: Any = None
        self._device_info: dict[str, Any] = {}
        self._selected_device_id: str = ""
        self._cached_devices: list[dict[str, Any]] = []
        self._devices_checked_at: float = 0.0
        self._conn_type: str = "none"
        self._product_name: str = ""
        self._error: str = ""
        self._last_bt_activate: float = 0.0
        self._last_packet_at: float = 0.0
        self._needs_lightbar_sync: bool = False
        self._last_lightbar_sync: float = 0.0

        self._latest = DS4StateSnapshot()
        self._latest_macro_buttons: set[str] = set()
        self._latest_macro_lt: float = 0.0
        self._latest_macro_rt: float = 0.0
        self._latest_macro_slot: int = 0
        self._latest_suppress_guide: bool = False
        self._left_tracker = _StickTracker()
        self._right_tracker = _StickTracker()

        self._bridge = _VirtualX360Bridge(on_rumble=self._on_game_rumble)
        self._shortcut_ctrl = _ShortcutController()
        self._macro_runner = _MacroRunner()
        self._mouse = _WinMouseInjector()
        self._touchpad_ctrl = _TouchpadMouseController(self._mouse)
        self._gyro_ctrl = _GyroController(self._mouse)
        self._gyro_ctrl.load_from_config(self._config)
        self._gyro_cal_state: str = "idle"
        self._gyro_cal_start: float = 0.0
        self._gyro_cal_duration: float = 2.0
        self._gyro_cal_samples: list[tuple[int, int, int, float, float]] = []
        self._gyro_cal_result: dict[str, Any] = {
            "bias": [self._config.gyro_bias_x, self._config.gyro_bias_y, self._config.gyro_bias_z],
            "deadband": self._config.gyro_deadband,
            "noise": 0.0,
            "pitch_offset": self._config.gyro_pitch_offset,
            "roll_offset": self._config.gyro_roll_offset,
            "samples": 0,
            "error": "",
        }
        self._vigembus_available: bool | None = None
        self._rumble_seq = 0
        self._active_rumble: tuple[int, int] = (0, 0)
        self._manual_rumble_active: bool = False
        self._last_game_rumble: tuple[int, int] = (0, 0)
        self._last_game_rumble_at: float = 0.0
        self._last_lightbar_tuple: tuple[int, int, int, int, int, int] | None = None
        self._last_shortcut_event: dict[str, Any] = {"seq": 0, "action": "", "detail": "", "ts": 0.0}
        self._active_profile_name: str = ""
        self._active_auto_profile: str = ""
        self._foreground_exe: str = ""
        self._last_auto_profile_check: float = 0.0

    @property
    def hid_available(self) -> bool:
        return _hid_mod is not None

    @property
    def vigembus_available(self) -> bool:
        if self._vigembus_available is None:
            if self._bridge.active:
                self._vigembus_available = True
            else:
                self._vigembus_available = _check_vigembus_available()
        return self._vigembus_available

    @property
    def xinput_bridge_active(self) -> bool:
        return self._bridge.active

    def get_config(self) -> DS4Config:
        with self._lock:
            return DS4Config(**asdict(self._config))

    def update_config(self, patch: dict[str, Any]) -> DS4Config:
        with self._lock:
            updated = self._config.apply_patch(patch)
            self._config = updated
            bridge_should_run = updated.xinput_bridge_enabled and self._running
            tp_enabled = updated.touchpad_mouse_enabled
            gyro_enabled = updated.gyro_enabled
            hex_color = updated.lightbar_hex
            brightness = updated.lightbar_brightness
        updated.save(self._config_path)

        if not tp_enabled:
            self._touchpad_ctrl.reset()
        if not gyro_enabled:
            self._gyro_ctrl.reset()

        if self._running:
            if bridge_should_run:
                ok = self._bridge.start()
                if ok:
                    self._vigembus_available = True
                elif self._bridge.last_error:
                    with self._lock:
                        self._error = self._bridge.last_error
            else:
                self._bridge.stop()

        if self._device is not None:
            self._reapply_lightbar_from_config()
        return updated

    def start(self) -> None:
        if self._running:
            return
        self._running = True
        with self._lock:
            want_bridge = self._config.xinput_bridge_enabled
        if want_bridge:
            if self._bridge.start():
                self._vigembus_available = True
            else:
                self._vigembus_available = False
        self._thread = threading.Thread(target=self._run, name="DS4HidPoller", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._running = False
        if self._thread and self._thread.is_alive():
            self._thread.join(timeout=0.75)
        self._thread = None
        self._touchpad_ctrl.reset()
        self._gyro_ctrl.reset()
        self._shortcut_ctrl.reset()
        self._macro_runner.reset()
        with self._lock:
            self._manual_rumble_active = False
            self._last_game_rumble = (0, 0)
        self._send_rumble_immediate(0, 0)
        self._close_device()
        self._bridge.stop()
        with self._lock:
            self._latest = DS4StateSnapshot()
            self._latest_macro_buttons = set()
            self._latest_macro_lt = 0.0
            self._latest_macro_rt = 0.0
            self._latest_macro_slot = 0
            self._latest_suppress_guide = False
            self._conn_type = "none"

    def calibrate_gyro_zero(self) -> dict[str, Any]:
        with self._lock:
            gyro = self._latest.gyro
        bias = self._gyro_ctrl.calibrate_zero(gyro)
        self.update_config(
            {"gyro_bias_x": bias[0], "gyro_bias_y": bias[1], "gyro_bias_z": bias[2]}
        )
        return {"ok": True, "bias": bias}

    def start_gyro_calibration(self, duration_s: float = 2.0) -> dict[str, Any]:
        with self._lock:
            if not self._latest.connected:
                return {"ok": False, "error": "DualShock 4 belum terhubung."}
            self._gyro_cal_state = "sampling"
            self._gyro_cal_start = time.perf_counter()
            self._gyro_cal_duration = _clamp(float(duration_s), 0.5, 5.0)
            self._gyro_cal_samples = []
            self._gyro_cal_result["error"] = ""
        return {"ok": True, "state": "sampling", "duration_s": self._gyro_cal_duration}

    def get_gyro_calibration_status(self) -> dict[str, Any]:
        with self._lock:
            state = self._gyro_cal_state
            if state == "sampling":
                elapsed = max(0.0, time.perf_counter() - self._gyro_cal_start)
                progress = _clamp(elapsed / max(self._gyro_cal_duration, 0.1), 0.0, 1.0)
                samples = len(self._gyro_cal_samples)
            elif state == "done":
                progress = 1.0
                samples = int(self._gyro_cal_result.get("samples", 0))
            else:
                progress = 0.0
                samples = int(self._gyro_cal_result.get("samples", 0))
            res = dict(self._gyro_cal_result)
        return {
            "ok": True,
            "state": state,
            "progress": round(progress, 3),
            "samples": samples,
            "bias": res.get("bias", [0.0, 0.0, 0.0]),
            "deadband": res.get("deadband", self._config.gyro_deadband),
            "noise": res.get("noise", 0.0),
            "pitch_offset": res.get("pitch_offset", self._config.gyro_pitch_offset),
            "roll_offset": res.get("roll_offset", self._config.gyro_roll_offset),
            "error": res.get("error", ""),
        }

    def reset_gyro_calibration(self) -> dict[str, Any]:
        updated = self.update_config(
            {
                "gyro_bias_x": 0.0,
                "gyro_bias_y": 0.0,
                "gyro_bias_z": 0.0,
                "gyro_deadband": 35,
                "gyro_pitch_offset": 0.0,
                "gyro_roll_offset": 0.0,
            }
        )
        self._gyro_ctrl.load_from_config(updated)
        with self._lock:
            self._gyro_cal_state = "idle"
            self._gyro_cal_samples = []
            self._gyro_cal_result = {
                "bias": [0.0, 0.0, 0.0],
                "deadband": 35,
                "noise": 0.0,
                "pitch_offset": 0.0,
                "roll_offset": 0.0,
                "samples": 0,
                "error": "",
            }
        return {"ok": True, "config": asdict(updated)}

    def shutdown(self) -> None:
        self.stop()

    def reset_stats(self) -> None:
        with self._lock:
            self._left_tracker.reset()
            self._right_tracker.reset()

    def read_snapshot(self) -> tuple[DS4StateSnapshot, StickStats, StickStats]:
        with self._lock:
            return (
                self._latest,
                self._left_tracker.snapshot(),
                self._right_tracker.snapshot(),
            )

    def read_effective_x360(self, now: float | None = None) -> dict[str, Any]:
        with self._lock:
            snap = self._latest
            cur_cfg = self._config
            m_btns = set(self._latest_macro_buttons)
            m_lt = self._latest_macro_lt
            m_rt = self._latest_macro_rt
            m_slot = self._latest_macro_slot
            sup_guide = self._latest_suppress_guide
        if not snap.connected:
            return {"buttons": [], "lt": 0.0, "rt": 0.0, "active_macro_slot": 0}
        eff = compute_effective_x360_state(
            snap,
            cur_cfg,
            macro_buttons=m_btns,
            macro_lt=m_lt,
            macro_rt=m_rt,
            suppress_guide=sup_guide,
            now=now,
        )
        return {
            "buttons": eff["buttons"],
            "lt": round(eff["lt"], 4),
            "rt": round(eff["rt"], 4),
            "active_macro_slot": int(m_slot),
        }

    def list_devices(self, force: bool = False) -> list[dict[str, Any]]:
        now = time.monotonic()
        if force or (now - self._devices_checked_at) >= 2.0:
            raw_list = enumerate_ds4_devices()
            self._cached_devices = raw_list
            self._devices_checked_at = now
        else:
            raw_list = list(self._cached_devices)
        selected_id = self._selected_device_id
        out: list[dict[str, Any]] = []
        for idx, dev in enumerate(raw_list):
            dev_id = str(dev.get("id") or _path_to_id(dev.get("path", "")))
            out.append(
                {
                    "index": idx,
                    "id": dev_id,
                    "product_name": str(dev.get("product_name") or "DualShock 4"),
                    "connection_type": str(dev.get("connection_type") or "bluetooth"),
                    "serial": str(dev.get("serial") or ""),
                    "selected": bool(selected_id and dev_id == selected_id) or (not selected_id and idx == 0),
                }
            )
        return out

    def select_device(self, device_id: str) -> dict[str, Any]:
        target_id = str(device_id or "")
        with self._lock:
            self._selected_device_id = target_id
        self._touchpad_ctrl.reset()
        self._gyro_ctrl.reset()
        self._macro_runner.reset()
        self._bridge.neutral()
        self._close_device()
        with self._lock:
            self._latest = DS4StateSnapshot()
            self._latest_macro_buttons = set()
            self._latest_macro_lt = 0.0
            self._latest_macro_rt = 0.0
            self._latest_macro_slot = 0
            self._latest_suppress_guide = False
            self._conn_type = "none"
        return {"ok": True, "selected_device_id": target_id}

    def get_last_shortcut_event(self) -> dict[str, Any]:
        with self._lock:
            return dict(self._last_shortcut_event)

    def _emit_shortcut_event(self, action: str, detail: str) -> None:
        with self._lock:
            seq = int(self._last_shortcut_event.get("seq", 0)) + 1
            self._last_shortcut_event = {
                "seq": seq,
                "action": str(action),
                "detail": str(detail),
                "ts": time.time(),
            }

    def _on_game_rumble(self, left_pct: int, right_pct: int) -> None:
        if not self._running:
            return
        now = time.monotonic()
        with self._lock:
            if not self._config.rumble_passthrough_enabled or self._manual_rumble_active:
                return
            scaled_l = int(_clamp(round(left_pct * self._config.rumble_left_pct / 100.0), 0.0, 100.0))
            scaled_r = int(_clamp(round(right_pct * self._config.rumble_right_pct / 100.0), 0.0, 100.0))
            if (scaled_l, scaled_r) == self._last_game_rumble:
                return
            if (scaled_l, scaled_r) != (0, 0) and self._last_game_rumble_at > 0.0:
                if (now - self._last_game_rumble_at) < GAME_RUMBLE_MIN_INTERVAL:
                    return
            self._last_game_rumble = (scaled_l, scaled_r)
            self._last_game_rumble_at = now
        self._send_rumble_immediate(scaled_l, scaled_r)

    def _apply_profile_dict_preserving_meta(self, profile: dict[str, Any]) -> None:
        with self._lock:
            cur_meta = {
                "auto_profile_enabled": self._config.auto_profile_enabled,
                "auto_profile_rules": [dict(r) for r in self._config.auto_profile_rules],
                "auto_profile_default": self._config.auto_profile_default,
            }
        patch = dict(profile.get("config") or {})
        patch.update(cur_meta)
        self.update_config(patch)
        with self._lock:
            self._active_profile_name = str(profile.get("profile_name") or "")

    def _handle_shortcut_actions(self, actions: list[str]) -> None:
        for action in actions:
            if action == "toggle_touchpad":
                cur = self.get_config().touchpad_mouse_enabled
                nxt = not cur
                self.update_config({"touchpad_mouse_enabled": nxt})
                self._emit_shortcut_event(action, "ON" if nxt else "OFF")
            elif action == "toggle_gyro":
                cur = self.get_config().gyro_enabled
                nxt = not cur
                self.update_config({"gyro_enabled": nxt})
                self._emit_shortcut_event(action, "ON" if nxt else "OFF")
            elif action in ("prev_profile", "next_profile"):
                profs = list_ds4_profiles()
                if not profs:
                    continue
                with self._lock:
                    cur_name = self._active_profile_name or self._active_auto_profile
                names = [p["profile_name"] for p in profs]
                if cur_name in names:
                    idx = names.index(cur_name)
                    nxt_idx = (idx - 1) % len(profs) if action == "prev_profile" else (idx + 1) % len(profs)
                else:
                    nxt_idx = -1 if action == "prev_profile" else 0
                chosen = profs[nxt_idx]
                self._apply_profile_dict_preserving_meta(chosen)
                self._emit_shortcut_event(action, chosen["profile_name"])

    def _check_auto_profile(self, now: float) -> None:
        with self._lock:
            enabled = self._config.auto_profile_enabled
            rules = [dict(r) for r in self._config.auto_profile_rules]
            default_prof = self._config.auto_profile_default
            prev_active = self._active_auto_profile
        if not enabled or not rules:
            return
        if self._last_auto_profile_check > 0.0 and (now - self._last_auto_profile_check) < AUTO_PROFILE_CHECK_INTERVAL:
            return
        self._last_auto_profile_check = now
        exe = get_foreground_exe_name()
        with self._lock:
            self._foreground_exe = exe
        exe_low = exe.lower()
        target_name = ""
        if exe_low:
            for rule in rules:
                if rule.get("exe", "").lower() == exe_low:
                    target_name = rule.get("profile", "")
                    break
        if not target_name and prev_active and default_prof:
            target_name = default_prof
        if not target_name or target_name == prev_active:
            return
        for prof in list_ds4_profiles():
            if prof.get("profile_name") == target_name:
                self._apply_profile_dict_preserving_meta(prof)
                with self._lock:
                    self._active_auto_profile = target_name
                self._emit_shortcut_event("auto_profile", f"{exe or 'Default'} -> {target_name}")
                break

    def get_status(self) -> dict[str, Any]:
        with self._lock:
            snap = self._latest
            conn_type = snap.connection_type if snap.connected else self._conn_type
            prod_name = snap.product_name or self._product_name
            err = self._error
            selected_id = self._selected_device_id
            active_auto = self._active_auto_profile
            fg_exe = self._foreground_exe
        return {
            "ok": True,
            "connected": snap.connected,
            "connection_type": conn_type if snap.connected else "none",
            "product_name": prod_name if snap.connected else "",
            "battery_pct": snap.battery_pct if snap.connected else 0,
            "charging": snap.charging if snap.connected else False,
            "vigembus_available": self.vigembus_available,
            "xinput_bridge_active": self._bridge.active,
            "selected_device_id": selected_id,
            "active_auto_profile": active_auto,
            "foreground_exe": fg_exe,
            "devices": self.list_devices(),
            "error": err,
        }

    def toggle_xinput_bridge(self, enabled: bool) -> dict[str, Any]:
        cfg_updated = self.update_config({"xinput_bridge_enabled": bool(enabled)})
        if enabled and not self._bridge.active and self._running:
            ok = self._bridge.start()
            self._vigembus_available = ok
            if not ok:
                return {
                    "ok": False,
                    "enabled": False,
                    "vigembus_available": False,
                    "xinput_bridge_active": False,
                    "error": self._bridge.last_error or "ViGEmBus is not installed.",
                }
        elif not enabled:
            self._bridge.stop()
        return {
            "ok": True,
            "enabled": cfg_updated.xinput_bridge_enabled,
            "vigembus_available": self.vigembus_available,
            "xinput_bridge_active": self._bridge.active,
            "error": "",
        }

    def set_lightbar(self, hex_color: str, brightness: int = 100) -> dict[str, Any]:
        norm = normalize_hex_color(hex_color)
        bright = int(_clamp(float(brightness), 0.0, 100.0))
        with self._lock:
            self._config = self._config.apply_patch(
                {"lightbar_hex": norm, "lightbar_brightness": bright}
            )
            saved_cfg = DS4Config(**asdict(self._config))
        saved_cfg.save(self._config_path)
        r, g, b = parse_hex_color(norm)
        sent = self._send_output_report(r, g, b, bright, self._active_rumble[0], self._active_rumble[1])
        return {"ok": True, "lightbar_hex": norm, "lightbar_brightness": bright, "sent": sent}

    def test_rumble(self, left_pct: int, right_pct: int, duration_ms: int = 400) -> dict[str, Any]:
        l_val = int(_clamp(float(left_pct), 0.0, 100.0))
        r_val = int(_clamp(float(right_pct), 0.0, 100.0))
        dur_s = _clamp(float(duration_ms) / 1000.0, 0.05, 5.0)
        with self._lock:
            self._rumble_seq += 1
            seq = self._rumble_seq
            self._manual_rumble_active = True
        sent = self._send_rumble_immediate(l_val, r_val)

        def _stop_later() -> None:
            time.sleep(dur_s)
            with self._lock:
                if self._rumble_seq != seq:
                    return
                self._manual_rumble_active = False
            self._send_rumble_immediate(0, 0)

        threading.Thread(target=_stop_later, daemon=True).start()
        return {"ok": True, "sent": sent}

    def set_rumble_continuous(
        self, enabled: bool, left_pct: int = 80, right_pct: int = 80
    ) -> dict[str, Any]:
        with self._lock:
            self._rumble_seq += 1
            self._manual_rumble_active = bool(enabled)
        if enabled:
            l_val = int(_clamp(float(left_pct), 0.0, 100.0))
            r_val = int(_clamp(float(right_pct), 0.0, 100.0))
            sent = self._send_rumble_immediate(l_val, r_val)
        else:
            sent = self._send_rumble_immediate(0, 0)
        return {"ok": True, "enabled": bool(enabled), "sent": sent}

    def reset_config_defaults(self) -> DS4Config:
        default_cfg = DS4Config()
        with self._lock:
            self._config = default_cfg
            bridge_should_run = default_cfg.xinput_bridge_enabled and self._running
            hex_color = default_cfg.lightbar_hex
            brightness = default_cfg.lightbar_brightness
        default_cfg.save(self._config_path)
        self._gyro_ctrl.load_from_config(default_cfg)
        self._touchpad_ctrl.reset()
        self._gyro_ctrl.reset()
        self._macro_runner.reset()
        if self._running:
            if bridge_should_run:
                self._bridge.start()
            else:
                self._bridge.stop()
        if self._device is not None:
            r, g, b = parse_hex_color(hex_color)
            self._send_output_report(r, g, b, brightness, self._active_rumble[0], self._active_rumble[1])
        return default_cfg

    def _send_rumble_immediate(self, left_pct: int, right_pct: int) -> bool:
        with self._lock:
            self._active_rumble = (left_pct, right_pct)
            cur_cfg = self._config
            bat_pct = self._latest.battery_pct if self._latest.connected else 0
            charging = self._latest.charging if self._latest.connected else False
        r, g, b, brightness, f_on, f_off = compute_effective_lightbar(cur_cfg, bat_pct, charging)
        if f_on or f_off:
            return self._send_output_report(r, g, b, brightness, left_pct, right_pct, flash_on=f_on, flash_off=f_off)
        return self._send_output_report(r, g, b, brightness, left_pct, right_pct)

    def _reapply_lightbar_from_config(self) -> bool:
        with self._lock:
            cur_cfg = self._config
            bat_pct = self._latest.battery_pct if self._latest.connected else 0
            charging = self._latest.charging if self._latest.connected else False
            rumble_l, rumble_r = self._active_rumble
        eff = compute_effective_lightbar(cur_cfg, bat_pct, charging)
        r, g, b, brightness, f_on, f_off = eff
        if f_on or f_off:
            sent = self._send_output_report(r, g, b, brightness, rumble_l, rumble_r, flash_on=f_on, flash_off=f_off)
        else:
            sent = self._send_output_report(r, g, b, brightness, rumble_l, rumble_r)
        if sent:
            self._last_lightbar_tuple = eff
        return sent

    def _maybe_resync_lightbar(
        self,
        now: float,
        is_bt_basic: bool,
        battery_pct: int = 0,
        charging: bool = False,
    ) -> bool:
        """Re-apply lightbar after sleep/wake gap, BT 0x01 -> 0x11, or dynamic color change."""
        if self._last_packet_at > 0.0 and (now - self._last_packet_at) >= DS4_WAKE_GAP_SECONDS:
            self._needs_lightbar_sync = True
        self._last_packet_at = now

        if is_bt_basic:
            self._needs_lightbar_sync = True
            return False

        with self._lock:
            cur_cfg = self._config
        eff = compute_effective_lightbar(cur_cfg, battery_pct, charging)
        if self._last_lightbar_tuple is not None and eff != self._last_lightbar_tuple:
            self._needs_lightbar_sync = True

        if not self._needs_lightbar_sync:
            return False

        if self._last_lightbar_sync > 0.0 and (now - self._last_lightbar_sync) < DS4_LIGHTBAR_RESYNC_COOLDOWN:
            return False

        self._last_lightbar_sync = now
        r, g, b, brightness, f_on, f_off = eff
        with self._lock:
            rumble_l, rumble_r = self._active_rumble
        if f_on or f_off:
            sent = self._send_output_report(r, g, b, brightness, rumble_l, rumble_r, flash_on=f_on, flash_off=f_off)
        else:
            sent = self._send_output_report(r, g, b, brightness, rumble_l, rumble_r)
        if sent:
            self._needs_lightbar_sync = False
            self._last_lightbar_tuple = eff
        return sent

    def _send_output_report(
        self,
        r: int,
        g: int,
        b: int,
        brightness: int,
        rumble_left_pct: int,
        rumble_right_pct: int,
        flash_on: int = 0,
        flash_off: int = 0,
    ) -> bool:
        with self._io_lock:
            dev = self._device
            conn_type = self._conn_type
            if dev is None or conn_type not in ("usb", "bluetooth"):
                return False
            payload = build_ds4_output_report(
                connection_type=conn_type,
                r=r,
                g=g,
                b=b,
                brightness=brightness,
                rumble_left_pct=rumble_left_pct,
                rumble_right_pct=rumble_right_pct,
                flash_on=flash_on,
                flash_off=flash_off,
            )
            try:
                res = dev.write(payload)
                if isinstance(res, int) and res < 0:
                    err_msg = ""
                    try:
                        err_msg = str(dev.error() or "")
                    except Exception:
                        pass
                    with self._lock:
                        self._error = err_msg or "Failed to write DS4 output report."
                    return False
                return True
            except Exception as exc:
                with self._lock:
                    self._error = str(exc)
                return False

    def _activate_bluetooth_full_report(self, dev: Any) -> None:
        """Request calibration feature reports so Bluetooth DS4 switches from 0x01 to 0x11."""
        for report_id, length in ((0x02, 37), (0x05, 41)):
            try:
                dev.get_feature_report(report_id, length)
            except Exception:
                pass
        # Drain stale queued 0x01 reports so fresh 0x11 packets are read right away.
        for _ in range(16):
            try:
                if not dev.read(547, 0):
                    break
            except Exception:
                break
        self._last_bt_activate = time.perf_counter()

    def _open_device(self) -> bool:
        if _hid_mod is None:
            with self._lock:
                self._error = "hidapi package is not installed."
            return False
        devices = enumerate_ds4_devices()
        if not devices:
            return False
        info = None
        if self._selected_device_id:
            for d in devices:
                if str(d.get("id") or _path_to_id(d.get("path", ""))) == self._selected_device_id:
                    info = d
                    break
        if info is None:
            info = devices[0]
            with self._lock:
                self._selected_device_id = str(info.get("id") or _path_to_id(info.get("path", "")))
        try:
            dev = _hid_mod.device()
            dev.open_path(info["path"])
            dev.set_nonblocking(False)
            with self._io_lock:
                self._device = dev
                self._device_info = info
                self._conn_type = info["connection_type"]
                self._product_name = info["product_name"]
                if self._conn_type == "bluetooth":
                    self._activate_bluetooth_full_report(dev)
            with self._lock:
                self._error = ""
            # Apply configured lightbar immediately on connect.
            sent = self._reapply_lightbar_from_config()
            self._last_packet_at = 0.0
            self._last_lightbar_sync = 0.0
            # On Bluetooth, also re-sync once the first full 0x11 report arrives to ensure the radio accepted it.
            self._needs_lightbar_sync = (self._conn_type == "bluetooth") or (not sent)
            return True
        except Exception as exc:
            err_text = str(exc)
            low = err_text.lower()
            if any(k in low for k in ("access", "denied", "open", "busy")):
                friendly = "Gagal membuka DualShock 4 (kemungkinan sedang digunakan aplikasi lain seperti DS4Windows)."
            else:
                friendly = err_text
            with self._lock:
                self._error = friendly
            self._close_device()
            return False

    def _close_device(self) -> None:
        self._last_packet_at = 0.0
        self._last_lightbar_sync = 0.0
        self._needs_lightbar_sync = False
        with self._io_lock:
            dev = self._device
            self._device = None
            if dev is not None:
                try:
                    dev.close()
                except Exception:
                    pass

    def _run(self) -> None:
        next_reconnect = 0.0
        while self._running:
            now = time.perf_counter()
            if self._device is None:
                if now >= next_reconnect:
                    opened = self._open_device()
                    next_reconnect = now + (0.2 if opened else 1.5)
                if self._device is None:
                    time.sleep(0.1)
                    continue

            try:
                with self._io_lock:
                    dev = self._device
                    if dev is None:
                        continue
                    raw = dev.read(547, 10)
            except Exception as exc:
                with self._lock:
                    self._error = str(exc)
                    self._latest = DS4StateSnapshot()
                    self._latest_macro_buttons = set()
                    self._latest_macro_lt = 0.0
                    self._latest_macro_rt = 0.0
                    self._latest_macro_slot = 0
                    self._latest_suppress_guide = False
                    self._conn_type = "none"
                    if self._gyro_cal_state == "sampling":
                        self._gyro_cal_state = "failed"
                        self._gyro_cal_result["error"] = "DualShock 4 terputus saat kalibrasi."
                        self._gyro_cal_samples = []
                self._touchpad_ctrl.reset()
                self._gyro_ctrl.reset()
                self._macro_runner.reset()
                self._bridge.neutral()
                self._close_device()
                next_reconnect = time.perf_counter() + 1.0
                continue

            if not raw:
                self._check_auto_profile(now)
                continue

            raw_bytes = bytes(raw)
            expected_conn = self._conn_type
            parsed = parse_ds4_report(raw_bytes, expected_conn_type=expected_conn)
            if parsed is None:
                continue

            # If a Bluetooth DS4 is still emitting basic 0x01 reports, re-trigger full 0x11 mode.
            is_bt_basic = expected_conn == "bluetooth" and raw_bytes[0] == 0x01
            if is_bt_basic and (now - self._last_bt_activate) > 1.5:
                with self._io_lock:
                    if self._device is not None:
                        self._activate_bluetooth_full_report(self._device)

            # Never downgrade a Bluetooth connection back to USB when basic 0x01 arrives.
            if parsed.connection_type == "bluetooth" or self._conn_type != "bluetooth":
                self._conn_type = parsed.connection_type

            with self._lock:
                prev_bat = self._latest.battery_pct if self._latest.connected else 0
                prev_chg = self._latest.charging if self._latest.connected else False
            eff_bat_pct = prev_bat if is_bt_basic else parsed.battery_pct
            eff_chg = prev_chg if is_bt_basic else parsed.charging
            self._maybe_resync_lightbar(now, is_bt_basic, battery_pct=eff_bat_pct, charging=eff_chg)

            cal_cfg_to_save: DS4Config | None = None
            with self._lock:
                if self._gyro_cal_state == "sampling":
                    self._gyro_cal_samples.append(
                        (
                            parsed.gyro[0],
                            parsed.gyro[1],
                            parsed.gyro[2],
                            parsed.pitch_deg,
                            parsed.roll_deg,
                        )
                    )
                    if (now - self._gyro_cal_start) >= self._gyro_cal_duration:
                        try:
                            cal = compute_gyro_calibration(self._gyro_cal_samples)
                            bx, by, bz = cal["bias"]
                            self._config = self._config.apply_patch(
                                {
                                    "gyro_bias_x": bx,
                                    "gyro_bias_y": by,
                                    "gyro_bias_z": bz,
                                    "gyro_deadband": cal["deadband"],
                                    "gyro_pitch_offset": cal["pitch_offset"],
                                    "gyro_roll_offset": cal["roll_offset"],
                                }
                            )
                            self._gyro_ctrl.load_from_config(self._config)
                            cal_cfg_to_save = DS4Config(**asdict(self._config))
                            self._gyro_cal_result = {**cal, "error": ""}
                            self._gyro_cal_state = "done"
                        except ValueError as exc:
                            self._gyro_cal_result["error"] = str(exc)
                            self._gyro_cal_result["samples"] = len(self._gyro_cal_samples)
                            self._gyro_cal_state = "failed"
                        self._gyro_cal_samples = []

                prev_bat = self._latest.battery_pct if self._latest.connected else 0
                prev_chg = self._latest.charging if self._latest.connected else False
                bat_pct = prev_bat if is_bt_basic else parsed.battery_pct
                chg = prev_chg if is_bt_basic else parsed.charging
                cur_cfg = self._config
                snap = DS4StateSnapshot(
                    connected=True,
                    connection_type=self._conn_type,
                    product_name=self._product_name or "DualShock 4",
                    battery_pct=bat_pct,
                    charging=chg,
                    lx=parsed.lx,
                    ly=parsed.ly,
                    rx=parsed.rx,
                    ry=parsed.ry,
                    lt=parsed.lt,
                    rt=parsed.rt,
                    buttons=parsed.buttons,
                    gyro=parsed.gyro,
                    accel=parsed.accel,
                    pitch_deg=parsed.pitch_deg - cur_cfg.gyro_pitch_offset,
                    roll_deg=parsed.roll_deg - cur_cfg.gyro_roll_offset,
                    touches=parsed.touches,
                    timestamp=parsed.timestamp,
                )
                self._latest = snap
                cal_lx, cal_ly, cal_rx, cal_ry, _cal_lt, _cal_rt = (
                    compute_calibrated_sticks_triggers(snap, cur_cfg)
                )
                self._left_tracker.update(cal_lx, cal_ly)
                self._right_tracker.update(cal_rx, cal_ry)

            if cal_cfg_to_save is not None:
                try:
                    cal_cfg_to_save.save(self._config_path)
                except Exception:
                    pass

            if cur_cfg.touchpad_mouse_enabled:
                self._touchpad_ctrl.update(snap, cur_cfg)
            else:
                self._touchpad_ctrl.reset()

            sc_actions, suppress_guide = self._shortcut_ctrl.step(snap, cur_cfg.shortcuts_enabled)
            if sc_actions:
                self._handle_shortcut_actions(sc_actions)
                with self._lock:
                    cur_cfg = self._config

            self._check_auto_profile(now)

            gyro_offset = self._gyro_ctrl.update(snap, cur_cfg)

            m_btns, m_lt, m_rt = self._macro_runner.step(snap, cur_cfg)
            m_slot = self._macro_runner.active_slot or 0
            with self._lock:
                self._latest_macro_buttons = set(m_btns)
                self._latest_macro_lt = float(m_lt)
                self._latest_macro_rt = float(m_rt)
                self._latest_macro_slot = int(m_slot)
                self._latest_suppress_guide = bool(suppress_guide)

            if self._bridge.active and cur_cfg.xinput_bridge_enabled:
                self._bridge.update(
                    snap,
                    cur_cfg,
                    gyro_offset=gyro_offset,
                    macro_buttons=m_btns,
                    macro_lt=m_lt,
                    macro_rt=m_rt,
                    suppress_guide=suppress_guide,
                )
