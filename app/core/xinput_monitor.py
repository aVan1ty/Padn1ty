"""250 Hz background XInput monitor via ctypes (xinput1_4.dll)."""

from __future__ import annotations

import ctypes
import math
import threading
import time
from dataclasses import dataclass

ERROR_SUCCESS = 0
SECTOR_COUNT = 36

# Standard XInput button bitmasks
XINPUT_BUTTONS: tuple[tuple[str, int], ...] = (
    ("A", 0x1000),
    ("B", 0x2000),
    ("X", 0x4000),
    ("Y", 0x8000),
    ("LB", 0x0100),
    ("RB", 0x0200),
    ("BACK", 0x0020),
    ("START", 0x0010),
    ("L3", 0x0040),
    ("R3", 0x0080),
    ("UP", 0x0001),
    ("DOWN", 0x0002),
    ("LEFT", 0x0004),
    ("RIGHT", 0x0008),
)


class _XINPUT_GAMEPAD(ctypes.Structure):
    _fields_ = [
        ("wButtons", ctypes.c_ushort),
        ("bLeftTrigger", ctypes.c_ubyte),
        ("bRightTrigger", ctypes.c_ubyte),
        ("sThumbLX", ctypes.c_short),
        ("sThumbLY", ctypes.c_short),
        ("sThumbRX", ctypes.c_short),
        ("sThumbRY", ctypes.c_short),
    ]


class _XINPUT_STATE(ctypes.Structure):
    _fields_ = [
        ("dwPacketNumber", ctypes.c_ulong),
        ("Gamepad", _XINPUT_GAMEPAD),
    ]


class _XINPUT_VIBRATION(ctypes.Structure):
    _fields_ = [
        ("wLeftMotorSpeed", ctypes.c_ushort),
        ("wRightMotorSpeed", ctypes.c_ushort),
    ]


class _XINPUT_BATTERY_INFORMATION(ctypes.Structure):
    _fields_ = [
        ("BatteryType", ctypes.c_ubyte),
        ("BatteryLevel", ctypes.c_ubyte),
    ]


BATTERY_DEVTYPE_GAMEPAD = 0x00
BATTERY_TYPE_DISCONNECTED = 0x00
BATTERY_TYPE_WIRED = 0x01
BATTERY_LEVEL_EMPTY = 0x00
BATTERY_LEVEL_LOW = 0x01
BATTERY_LEVEL_MEDIUM = 0x02
BATTERY_LEVEL_FULL = 0x03

_XINPUT_BATTERY_LEVEL_MAP: dict[int, tuple[str, int]] = {
    BATTERY_LEVEL_EMPTY: ("empty", 10),
    BATTERY_LEVEL_LOW: ("low", 25),
    BATTERY_LEVEL_MEDIUM: ("medium", 65),
    BATTERY_LEVEL_FULL: ("full", 100),
}


def _load_xinput_dll():
    if not hasattr(ctypes, "windll"):
        return None
    for name in ("xinput1_4.dll", "xinput1_3.dll", "xinput9_1_0.dll"):
        try:
            dll = ctypes.windll.LoadLibrary(name)
            dll.XInputGetState.argtypes = [ctypes.c_ulong, ctypes.POINTER(_XINPUT_STATE)]
            dll.XInputGetState.restype = ctypes.c_ulong
            dll.XInputSetState.argtypes = [ctypes.c_ulong, ctypes.POINTER(_XINPUT_VIBRATION)]
            dll.XInputSetState.restype = ctypes.c_ulong
            try:
                dll.XInputGetBatteryInformation.argtypes = [
                    ctypes.c_ulong,
                    ctypes.c_ubyte,
                    ctypes.POINTER(_XINPUT_BATTERY_INFORMATION),
                ]
                dll.XInputGetBatteryInformation.restype = ctypes.c_ulong
            except AttributeError:
                pass
            return dll
        except (OSError, AttributeError):
            continue
    return None


def _norm_axis(raw: int) -> float:
    if raw >= 0:
        return min(1.0, raw / 32767.0)
    return max(-1.0, raw / 32768.0)


@dataclass(frozen=True)
class XInputStateSnapshot:
    connected: bool = False
    slot: int = 0
    packet_number: int = 0
    lx: float = 0.0
    ly: float = 0.0
    rx: float = 0.0
    ry: float = 0.0
    lt: float = 0.0
    rt: float = 0.0
    buttons: int = 0
    timestamp: float = 0.0
    transport: str = "none"  # "none" | "usb_dongle" | "bluetooth" | "connected"
    battery_level: str = "unknown"  # "unknown" | "wired" | "empty" | "low" | "medium" | "full"
    battery_pct: int = -1

    def pressed_names(self) -> list[str]:
        return [name for name, mask in XINPUT_BUTTONS if self.buttons & mask]


@dataclass(frozen=True)
class StickStats:
    max_left: float = 0.0
    max_right: float = 0.0
    max_up: float = 0.0
    max_down: float = 0.0
    sector_max: tuple[float, ...] = (0.0,) * SECTOR_COUNT
    circularity_error_pct: float = 0.0
    rest_jitter: float = 0.0
    sample_count: int = 0


class _StickTracker:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.max_left = 0.0
        self.max_right = 0.0
        self.max_up = 0.0
        self.max_down = 0.0
        self.sector_max = [0.0] * SECTOR_COUNT
        self.rest_jitter = 0.0
        self.sample_count = 0
        self._prev_x = 0.0
        self._prev_y = 0.0
        self._still_frames = 0

    def update(self, x: float, y: float) -> None:
        self.sample_count += 1
        if x < 0:
            self.max_left = max(self.max_left, abs(x))
        elif x > 0:
            self.max_right = max(self.max_right, x)
        if y > 0:
            self.max_up = max(self.max_up, y)
        elif y < 0:
            self.max_down = max(self.max_down, abs(y))

        r = math.hypot(x, y)
        delta = math.hypot(x - self._prev_x, y - self._prev_y)
        self._prev_x = x
        self._prev_y = y

        if r < 0.15 and delta < 0.005:
            self._still_frames += 1
            if self._still_frames >= 15:
                self.rest_jitter = max(self.rest_jitter, r)
        else:
            self._still_frames = 0

        if r >= 0.55:
            angle = math.atan2(y, x)
            if angle < 0:
                angle += 2.0 * math.pi
            idx = int(angle / (2.0 * math.pi) * SECTOR_COUNT) % SECTOR_COUNT
            if r > self.sector_max[idx]:
                self.sector_max[idx] = r

    def snapshot(self) -> StickStats:
        active = [r for r in self.sector_max if r > 0.0]
        if active:
            circ_err = sum(abs(r - 1.0) for r in active) / len(active) * 100.0
        else:
            circ_err = 0.0
        return StickStats(
            max_left=self.max_left,
            max_right=self.max_right,
            max_up=self.max_up,
            max_down=self.max_down,
            sector_max=tuple(self.sector_max),
            circularity_error_pct=circ_err,
            rest_jitter=self.rest_jitter,
            sample_count=self.sample_count,
        )


class XInputMonitor:
    """Polls XInput in a 250 Hz daemon thread without touching the Qt UI thread."""

    def __init__(self, poll_hz: float = 250.0, slot: int = 0) -> None:
        self._dll = _load_xinput_dll()
        self._interval = 1.0 / max(30.0, poll_hz)
        self._slot = slot if 0 <= slot <= 3 else 0
        self._lock = threading.Lock()
        self._running = False
        self._thread: threading.Thread | None = None

        self._latest = XInputStateSnapshot(slot=self._slot)
        self._left_tracker = _StickTracker()
        self._right_tracker = _StickTracker()
        self._recording = False
        self._recorded: list[tuple[float, float, float, float]] = []
        self._last_transport = "none"
        self._last_battery_level = "unknown"
        self._last_battery_pct = -1
        self._last_transport_check = 0.0
        self._rumble_seq: int = 0

    @property
    def dll_available(self) -> bool:
        return self._dll is not None

    def start(self) -> None:
        if self._running:
            return
        self._running = True
        self._thread = threading.Thread(target=self._run, name="XInputPoller250Hz", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._running = False
        self.stop_rumble()
        if self._thread and self._thread.is_alive():
            self._thread.join(timeout=0.5)
        self._thread = None

    def set_slot(self, slot: int) -> None:
        if 0 <= slot <= 3:
            with self._lock:
                self._slot = slot
                self._left_tracker.reset()
                self._right_tracker.reset()
                self._latest = XInputStateSnapshot(slot=slot)

    def reset_stats(self) -> None:
        with self._lock:
            self._left_tracker.reset()
            self._right_tracker.reset()

    def start_recording(self) -> None:
        with self._lock:
            self._recorded.clear()
            self._recording = True

    def stop_recording(self) -> list[tuple[float, float, float, float]]:
        with self._lock:
            self._recording = False
            out = list(self._recorded)
            self._recorded.clear()
            return out

    def recorded_snapshot(self) -> list[tuple[float, float, float, float]]:
        with self._lock:
            return list(self._recorded)

    def read_snapshot(self) -> tuple[XInputStateSnapshot, StickStats, StickStats]:
        with self._lock:
            return (
                self._latest,
                self._left_tracker.snapshot(),
                self._right_tracker.snapshot(),
            )

    def connected_slots(self) -> list[int]:
        if self._dll is None:
            return []
        state = _XINPUT_STATE()
        found = []
        for idx in range(4):
            if self._dll.XInputGetState(idx, ctypes.byref(state)) == ERROR_SUCCESS:
                found.append(idx)
        return found

    def set_rumble(self, left_pct: int, right_pct: int) -> bool:
        with self._lock:
            self._rumble_seq += 1
            slot = self._slot
        if self._dll is None:
            return False
        left_val = max(0, min(65535, round(left_pct * 65535 / 100)))
        right_val = max(0, min(65535, round(right_pct * 65535 / 100)))
        vib = _XINPUT_VIBRATION(wLeftMotorSpeed=left_val, wRightMotorSpeed=right_val)
        res = self._dll.XInputSetState(slot, ctypes.byref(vib))
        return res == ERROR_SUCCESS

    def stop_rumble(self) -> bool:
        return self.set_rumble(0, 0)

    def test_rumble(self, left_pct: int, right_pct: int, duration_s: float = 0.8) -> bool:
        if self._dll is None:
            return False
        with self._lock:
            self._rumble_seq += 1
            seq = self._rumble_seq
            slot = self._slot
        left_val = max(0, min(65535, round(left_pct * 65535 / 100)))
        right_val = max(0, min(65535, round(right_pct * 65535 / 100)))
        vib = _XINPUT_VIBRATION(wLeftMotorSpeed=left_val, wRightMotorSpeed=right_val)
        res = self._dll.XInputSetState(slot, ctypes.byref(vib))
        if res != ERROR_SUCCESS:
            return False

        def _stop_later() -> None:
            time.sleep(max(0.1, duration_s))
            with self._lock:
                if self._rumble_seq != seq:
                    return
            zero = _XINPUT_VIBRATION(0, 0)
            try:
                self._dll.XInputSetState(slot, ctypes.byref(zero))
            except Exception:
                pass

        threading.Thread(target=_stop_later, daemon=True).start()
        return True

    def _detect_transport(self, slot: int, now: float) -> tuple[str, str, int]:
        if self._last_transport != "none" and (now - self._last_transport_check) < 1.0:
            return self._last_transport, self._last_battery_level, self._last_battery_pct
        self._last_transport_check = now
        if self._dll is None or not hasattr(self._dll, "XInputGetBatteryInformation"):
            self._last_transport = "connected"
            self._last_battery_level = "unknown"
            self._last_battery_pct = -1
            return self._last_transport, self._last_battery_level, self._last_battery_pct
        batt = _XINPUT_BATTERY_INFORMATION()
        try:
            res = self._dll.XInputGetBatteryInformation(
                slot, BATTERY_DEVTYPE_GAMEPAD, ctypes.byref(batt)
            )
            if res == ERROR_SUCCESS:
                if batt.BatteryType == BATTERY_TYPE_WIRED:
                    self._last_transport = "usb_dongle"
                    self._last_battery_level = "wired"
                    self._last_battery_pct = -1
                elif batt.BatteryType in (0x02, 0x03, 0xFF):
                    self._last_transport = "bluetooth"
                    lvl, pct = _XINPUT_BATTERY_LEVEL_MAP.get(batt.BatteryLevel, ("unknown", -1))
                    self._last_battery_level = lvl
                    self._last_battery_pct = pct
                else:
                    self._last_transport = "connected"
                    self._last_battery_level = "unknown"
                    self._last_battery_pct = -1
            else:
                self._last_transport = "connected"
                self._last_battery_level = "unknown"
                self._last_battery_pct = -1
        except Exception:
            self._last_transport = "connected"
            self._last_battery_level = "unknown"
            self._last_battery_pct = -1
        return self._last_transport, self._last_battery_level, self._last_battery_pct

    def _run(self) -> None:
        state = _XINPUT_STATE()
        next_tick = time.perf_counter()
        while self._running:
            with self._lock:
                slot = self._slot
            if self._dll is not None:
                res = self._dll.XInputGetState(slot, ctypes.byref(state))
            else:
                res = 1167  # ERROR_DEVICE_NOT_CONNECTED

            now = time.perf_counter()
            if res == ERROR_SUCCESS:
                gp = state.Gamepad
                lx = _norm_axis(gp.sThumbLX)
                ly = _norm_axis(gp.sThumbLY)
                rx = _norm_axis(gp.sThumbRX)
                ry = _norm_axis(gp.sThumbRY)
                transport, batt_level, batt_pct = self._detect_transport(slot, now)
                snap = XInputStateSnapshot(
                    connected=True,
                    slot=slot,
                    packet_number=int(state.dwPacketNumber),
                    lx=lx,
                    ly=ly,
                    rx=rx,
                    ry=ry,
                    lt=gp.bLeftTrigger / 255.0,
                    rt=gp.bRightTrigger / 255.0,
                    buttons=int(gp.wButtons),
                    timestamp=now,
                    transport=transport,
                    battery_level=batt_level,
                    battery_pct=batt_pct,
                )
                with self._lock:
                    self._latest = snap
                    self._left_tracker.update(lx, ly)
                    self._right_tracker.update(rx, ry)
                    if self._recording:
                        self._recorded.append((lx, ly, rx, ry))
            else:
                self._last_transport = "none"
                self._last_battery_level = "unknown"
                self._last_battery_pct = -1
                with self._lock:
                    self._latest = XInputStateSnapshot(
                        connected=False,
                        slot=slot,
                        timestamp=now,
                        transport="none",
                        battery_level="unknown",
                        battery_pct=-1,
                    )

            next_tick += self._interval
            sleep_for = next_tick - time.perf_counter()
            if sleep_for > 0:
                time.sleep(sleep_for)
            else:
                next_tick = time.perf_counter()
