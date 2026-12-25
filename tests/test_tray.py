"""Offline unit tests for AppSettings.minimize_to_tray, SystemTrayIcon, and main.py tray wiring."""

from __future__ import annotations

import json
import queue
import threading
from pathlib import Path
from types import SimpleNamespace
from typing import Any

from app.core.settings import AppSettings
from app.core.tray import (
    ERROR_ALREADY_EXISTS,
    ID_TRAY_QUIT,
    ID_TRAY_SHOW,
    NIF_ICON,
    NIF_MESSAGE,
    NIF_TIP,
    NIM_ADD,
    NIM_DELETE,
    SW_RESTORE,
    WAIT_OBJECT_0,
    WM_CLOSE,
    WM_COMMAND,
    WM_DESTROY,
    WM_LBUTTONDBLCLK,
    WM_LBUTTONUP,
    WM_RBUTTONUP,
    WM_TRAYICON,
    SingleInstanceGuard,
    SystemTrayIcon,
    focus_window_by_title,
)
from app.main import _compute_initial_window_geometry, _wire_tray_lifecycle


class _FakeWin32API:
    """In-memory mock of _Win32TrayAPI that drives the real WNDPROC message loop."""

    def __init__(self, *, popup_return_cmd: int = 0) -> None:
        self.popup_return_cmd = popup_return_cmd
        self.registered_classes: list[str] = []
        self.unregistered_classes: list[str] = []
        self.notify_calls: list[tuple[int, int, str]] = []
        self.loaded_file_icons: list[str] = []
        self.default_icon_loads: int = 0
        self.destroyed_icons: list[Any] = []
        self.destroyed_windows: list[Any] = []
        self.popup_calls: int = 0
        self._wnd_proc = None
        self._queue: queue.Queue[tuple[int, int, int] | None] = queue.Queue()
        self._hwnd = 0x1234

    def get_module_handle(self) -> int:
        return 0x1000

    def register_class(self, wc: Any) -> int:
        self.registered_classes.append(str(wc.lpszClassName))
        self._wnd_proc = wc.lpfnWndProc
        return 42

    def unregister_class(self, class_name: str, hinst: Any) -> bool:
        self.unregistered_classes.append(str(class_name))
        return True

    def create_window(self, class_name: str, title: str, hinst: Any) -> int:
        return self._hwnd

    def destroy_window(self, hwnd: Any) -> bool:
        self.destroyed_windows.append(hwnd)
        if self._wnd_proc is not None:
            self._wnd_proc(hwnd, WM_DESTROY, 0, 0)
        return True

    def def_window_proc(self, hwnd: Any, msg: int, wparam: int, lparam: int) -> int:
        return 0

    def post_message(self, hwnd: Any, msg: int, wparam: int = 0, lparam: int = 0) -> bool:
        self._queue.put((msg, wparam, lparam))
        return True

    def post_quit_message(self, code: int = 0) -> None:
        self._queue.put(None)

    def get_message(self, msg: Any) -> int:
        item = self._queue.get(timeout=3.0)
        if item is None:
            return 0
        m_id, wparam, lparam = item
        msg.hwnd = self._hwnd
        msg.message = m_id
        msg.wParam = wparam
        msg.lParam = lparam
        return 1

    def translate_message(self, msg: Any) -> None:
        return None

    def dispatch_message(self, msg: Any) -> None:
        if self._wnd_proc is not None:
            self._wnd_proc(msg.hwnd, msg.message, msg.wParam, msg.lParam)

    def load_icon_from_file(self, path: str) -> int:
        self.loaded_file_icons.append(path)
        return 0xCAFE

    def load_default_icon(self) -> int:
        self.default_icon_loads += 1
        return 0xBEEF

    def destroy_icon(self, hicon: Any) -> bool:
        self.destroyed_icons.append(hicon)
        return True

    def shell_notify_icon(self, message: int, nid: Any) -> bool:
        self.notify_calls.append((int(message), int(nid.uFlags), str(nid.szTip)))
        return True

    def show_popup_menu(self, hwnd: Any) -> int:
        self.popup_calls += 1
        return self.popup_return_cmd


# --------------------------------------------------------------------------- #
# AppSettings tests
# --------------------------------------------------------------------------- #


def test_settings_minimize_to_tray_default_true(tmp_path: Path) -> None:
    s = AppSettings()
    assert s.minimize_to_tray is True

    missing = tmp_path / "does_not_exist.json"
    loaded = AppSettings.load(missing)
    assert loaded.minimize_to_tray is True


def test_settings_minimize_to_tray_roundtrip_and_update(tmp_path: Path) -> None:
    target = tmp_path / "settings.json"
    s = AppSettings(minimize_to_tray=True)
    s.save(target)

    raw = json.loads(target.read_text(encoding="utf-8"))
    assert raw["minimize_to_tray"] is True

    reloaded = AppSettings.load(target)
    assert reloaded.minimize_to_tray is True

    reloaded.update({"minimize_to_tray": False})
    assert reloaded.minimize_to_tray is False
    reloaded.save(target)
    assert AppSettings.load(target).minimize_to_tray is False

    reloaded.update({"minimize_to_tray": True})
    assert reloaded.minimize_to_tray is True


def test_settings_minimize_to_tray_legacy_and_invalid_json(tmp_path: Path) -> None:
    target = tmp_path / "settings.json"
    target.write_text(json.dumps({"theme": "light"}), encoding="utf-8")
    assert AppSettings.load(target).minimize_to_tray is True

    target.write_text(json.dumps({"minimize_to_tray": "yes"}), encoding="utf-8")
    assert AppSettings.load(target).minimize_to_tray is True


# --------------------------------------------------------------------------- #
# SystemTrayIcon tests
# --------------------------------------------------------------------------- #


def test_tray_noop_when_disabled() -> None:
    called: list[str] = []
    tray = SystemTrayIcon(
        icon_path=Path("nonexistent.ico"),
        tooltip="Padn1ty",
        on_show=lambda: called.append("show"),
        on_quit=lambda: called.append("quit"),
        enabled=False,
    )
    assert tray.start() is False
    assert tray.is_running is False
    assert tray.icon_added is False
    tray.stop()
    tray.stop()
    assert called == []


def test_tray_lifecycle_with_existing_icon_and_callbacks(tmp_path: Path) -> None:
    icon_file = tmp_path / "icon.ico"
    icon_file.write_bytes(b"\x00\x00\x01\x00")

    api = _FakeWin32API(popup_return_cmd=ID_TRAY_SHOW)
    events: list[str] = []
    show_ev = threading.Event()
    quit_ev = threading.Event()

    def _on_show() -> None:
        events.append("show")
        show_ev.set()

    def _on_quit() -> None:
        events.append("quit")
        quit_ev.set()

    tray = SystemTrayIcon(
        icon_path=icon_file,
        tooltip="Padn1ty",
        on_show=_on_show,
        on_quit=_on_quit,
        enabled=True,
        win32_api=api,
    )
    assert tray.start() is True
    assert tray.is_running is True
    assert tray.icon_added is True
    assert len(api.loaded_file_icons) == 1
    assert api.default_icon_loads == 0
    assert api.notify_calls[0] == (NIM_ADD, NIF_MESSAGE | NIF_TIP | NIF_ICON, "Padn1ty")

    # Left-click triggers on_show
    api.post_message(api._hwnd, WM_TRAYICON, 0, WM_LBUTTONUP)
    assert show_ev.wait(timeout=2.0)

    # Double-click triggers on_show
    show_ev.clear()
    api.post_message(api._hwnd, WM_TRAYICON, 0, WM_LBUTTONDBLCLK)
    assert show_ev.wait(timeout=2.0)

    # Right-click popup returning ID_TRAY_SHOW triggers on_show
    show_ev.clear()
    api.post_message(api._hwnd, WM_TRAYICON, 0, WM_RBUTTONUP)
    assert show_ev.wait(timeout=2.0)
    assert api.popup_calls == 1

    # Right-click popup returning ID_TRAY_QUIT triggers on_quit
    api.popup_return_cmd = ID_TRAY_QUIT
    api.post_message(api._hwnd, WM_TRAYICON, 0, WM_RBUTTONUP)
    assert quit_ev.wait(timeout=2.0)
    assert api.popup_calls == 2

    # WM_COMMAND fallback also works
    quit_ev.clear()
    api.post_message(api._hwnd, WM_COMMAND, ID_TRAY_QUIT, 0)
    assert quit_ev.wait(timeout=2.0)

    # Stop cleanly removes icon, destroys custom hicon, and unregisters class
    tray.stop()
    tray.stop()  # idempotent
    assert tray.is_running is False
    assert tray.icon_added is False
    assert any(msg == NIM_DELETE for msg, _, _ in api.notify_calls)
    assert api.destroyed_icons == [0xCAFE]
    assert len(api.unregistered_classes) == 1
    assert events == ["show", "show", "show", "quit", "quit"]


def test_tray_missing_icon_falls_back_to_default_and_never_crashes(tmp_path: Path) -> None:
    missing_icon = tmp_path / "missing.ico"
    api = _FakeWin32API()
    tray = SystemTrayIcon(
        icon_path=missing_icon,
        tooltip="Padn1ty",
        on_show=lambda: None,
        on_quit=lambda: None,
        enabled=True,
        win32_api=api,
    )
    assert tray.start() is True
    assert api.loaded_file_icons == []
    assert api.default_icon_loads == 1
    tray.stop()
    # System default icon must NOT be passed to DestroyIcon
    assert api.destroyed_icons == []


def test_tray_stop_called_from_on_quit_does_not_deadlock() -> None:
    api = _FakeWin32API(popup_return_cmd=ID_TRAY_QUIT)
    quit_done = threading.Event()
    tray_holder: list[SystemTrayIcon] = []

    def _on_quit() -> None:
        tray_holder[0].stop()
        quit_done.set()

    tray = SystemTrayIcon(
        icon_path=None,
        tooltip="Padn1ty",
        on_show=lambda: None,
        on_quit=_on_quit,
        enabled=True,
        win32_api=api,
    )
    tray_holder.append(tray)
    assert tray.start() is True

    api.post_message(api._hwnd, WM_TRAYICON, 0, WM_RBUTTONUP)
    assert quit_done.wait(timeout=2.0)
    # Wait for daemon thread to finish processing WM_CLOSE
    if tray._thread is not None:
        tray._thread.join(timeout=2.0)
    assert tray.is_running is False
    assert any(msg == NIM_DELETE for msg, _, _ in api.notify_calls)


# --------------------------------------------------------------------------- #
# app/main.py lifecycle wiring tests
# --------------------------------------------------------------------------- #


class _FakeEvent:
    def __init__(self) -> None:
        self.handlers: list[Any] = []

    def __iadd__(self, fn: Any) -> "_FakeEvent":
        self.handlers.append(fn)
        return self

    def fire(self) -> list[Any]:
        return [fn() for fn in self.handlers]


class _FakeWindow:
    def __init__(self) -> None:
        self.events = SimpleNamespace(closing=_FakeEvent())
        self.calls: list[str] = []

    def hide(self) -> None:
        self.calls.append("hide")

    def show(self) -> None:
        self.calls.append("show")

    def restore(self) -> None:
        self.calls.append("restore")

    def destroy(self) -> None:
        self.calls.append("destroy")


class _FakeTray:
    def __init__(self, icon_path: Path, tooltip: str, on_show: Any, on_quit: Any) -> None:
        self.icon_path = icon_path
        self.tooltip = tooltip
        self.on_show = on_show
        self.on_quit = on_quit
        self.started = 0
        self.stopped = 0

    def start(self) -> bool:
        self.started += 1
        return True

    def stop(self) -> None:
        self.stopped += 1


def test_main_closing_minimizes_when_enabled(tmp_path: Path) -> None:
    window = _FakeWindow()
    shutdown_calls: list[str] = []
    api = SimpleNamespace(
        _settings=AppSettings(minimize_to_tray=True),
        shutdown=lambda: shutdown_calls.append("shutdown"),
    )

    tray = _wire_tray_lifecycle(window, api, tmp_path / "icon.ico", tray_cls=_FakeTray)  # type: ignore[arg-type]

    # Closing while minimize_to_tray=True hides window and cancels close (returns False)
    results = window.events.closing.fire()
    assert results == [False]
    assert window.calls == ["hide"]
    assert shutdown_calls == []
    assert tray.stopped == 0

    # Restoring via tray calls show() and restore()
    tray.on_show()
    assert window.calls == ["hide", "show", "restore"]

    # Quitting via tray stops tray, destroys window, and allows closing
    tray.on_quit()
    assert tray.stopped == 1
    assert window.calls == ["hide", "show", "restore", "destroy"]

    results_after_quit = window.events.closing.fire()
    assert False not in results_after_quit
    assert shutdown_calls == ["shutdown"]


def test_main_closing_exits_normally_when_minimize_disabled(tmp_path: Path) -> None:
    window = _FakeWindow()
    shutdown_calls: list[str] = []
    api = SimpleNamespace(
        _settings=AppSettings(minimize_to_tray=False),
        shutdown=lambda: shutdown_calls.append("shutdown"),
    )

    tray = _wire_tray_lifecycle(window, api, tmp_path / "icon.ico", tray_cls=_FakeTray)  # type: ignore[arg-type]

    results = window.events.closing.fire()
    assert False not in results
    assert window.calls == []
    assert tray.stopped == 1
    assert shutdown_calls == ["shutdown"]


def test_compute_initial_window_geometry_centers_and_fits_work_area() -> None:
    # 1080p @ 125% scaling with left taskbar
    g = _compute_initial_window_geometry((48, 0, 1488, 864))
    assert g == {
        "x": 212,
        "y": 78,
        "width": 1160,
        "height": 708,
        "min_size": (920, 600),
    }
    assert g["x"] >= 48 and g["x"] + g["width"] <= 48 + 1488
    assert g["y"] >= 0 and g["y"] + g["height"] <= 864

    # Small 768p laptop
    g_small = _compute_initial_window_geometry((0, 0, 1280, 720))
    assert g_small["width"] <= 1280
    assert g_small["height"] <= 720
    assert g_small["x"] == (1280 - g_small["width"]) // 2
    assert g_small["y"] == (720 - g_small["height"]) // 2

    # Large 1440p monitor capped cleanly
    g_large = _compute_initial_window_geometry((0, 0, 2560, 1400))
    assert g_large["width"] == 1160
    assert g_large["height"] == 720
    assert g_large["x"] == (2560 - 1160) // 2
    assert g_large["y"] == (1400 - 720) // 2


def test_main_closing_opens_close_prompt_and_executes_tray_or_quit(tmp_path: Path) -> None:
    import threading

    class _FakeWindowWithJs(_FakeWindow):
        def __init__(self) -> None:
            super().__init__()
            self.js_calls: list[str] = []
            self.js_event = threading.Event()

        def evaluate_js(self, script: str) -> None:
            self.js_calls.append(script)
            self.js_event.set()

    window = _FakeWindowWithJs()
    shutdown_calls: list[str] = []
    attached: dict[str, Any] = {}

    def attach_tray_callbacks(on_minimize: Any, on_quit: Any) -> None:
        attached["minimize"] = on_minimize
        attached["quit"] = on_quit

    api = SimpleNamespace(
        _settings=AppSettings(minimize_to_tray=True),
        shutdown=lambda: shutdown_calls.append("shutdown"),
        attach_tray_callbacks=attach_tray_callbacks,
    )

    tray = _wire_tray_lifecycle(window, api, tmp_path / "icon.ico", tray_cls=_FakeTray)  # type: ignore[arg-type]

    # Closing opens the JS choice modal asynchronously and cancels immediate close
    results = window.events.closing.fire()
    assert results == [False]
    assert window.js_event.wait(1.0)
    assert len(window.js_calls) == 1
    assert "__padn1tyOpenClosePrompt" in window.js_calls[0]
    assert window.calls == []
    assert shutdown_calls == []

    # Choosing "Minimize to Tray" hides window without shutting down
    attached["minimize"]()
    assert window.calls == ["hide"]
    assert shutdown_calls == []
    assert tray.stopped == 0

    # Choosing "Quit All" stops tray, destroys window, and allows closing
    attached["quit"]()
    assert tray.stopped == 1
    assert window.calls == ["hide", "destroy"]
    results_after_quit = window.events.closing.fire()
    assert False not in results_after_quit
    assert shutdown_calls == ["shutdown"]


def test_tray_trigger_show_invokes_callback() -> None:
    called: list[str] = []
    tray = SystemTrayIcon(
        icon_path=None,
        tooltip="Padn1ty",
        on_show=lambda: called.append("show"),
        on_quit=lambda: None,
        enabled=False,
    )
    tray.trigger_show()
    assert called == ["show"]


def test_focus_window_by_title_restores_and_focuses() -> None:
    class _FakeFocusAPI:
        def __init__(self, hwnd: int, iconic: bool) -> None:
            self.hwnd = hwnd
            self.iconic = iconic
            self.calls: list[tuple[str, Any]] = []

        def find_window(self, title: str) -> int:
            self.calls.append(("find", title))
            return self.hwnd

        def is_iconic(self, hwnd: int) -> bool:
            self.calls.append(("iconic", hwnd))
            return self.iconic

        def show_window(self, hwnd: int, cmd: int) -> bool:
            self.calls.append(("show", (hwnd, cmd)))
            return True

        def set_foreground_window(self, hwnd: int) -> bool:
            self.calls.append(("fg", hwnd))
            return True

    api_min = _FakeFocusAPI(hwnd=0x999, iconic=True)
    assert focus_window_by_title("Padn1ty", win32_api=api_min) is True
    assert ("show", (0x999, SW_RESTORE)) in api_min.calls
    assert ("fg", 0x999) in api_min.calls

    api_miss = _FakeFocusAPI(hwnd=0, iconic=False)
    assert focus_window_by_title("Padn1ty", win32_api=api_miss) is False


def test_single_instance_guard_primary_and_secondary_signaling() -> None:
    class _FakeSingletonAPI:
        def __init__(self) -> None:
            self.mutex_exists = False
            self.events: dict[int, threading.Event] = {}
            self.names: dict[str, int] = {}
            self._next_handle = 100
            self.calls: list[str] = []
            self.closed_handles: list[int] = []
            self.released_mutexes: list[int] = []

        def create_event(self, manual_reset: bool, initial_state: bool, name: str | None) -> int:
            if name is not None and name in self.names:
                return self.names[name]
            hid = self._next_handle
            self._next_handle += 1
            ev = threading.Event()
            if initial_state:
                ev.set()
            self.events[hid] = ev
            if name is not None:
                self.names[name] = hid
            return hid

        def create_mutex(self, name: str) -> tuple[int, int]:
            hid = self._next_handle
            self._next_handle += 1
            if self.mutex_exists:
                return hid, ERROR_ALREADY_EXISTS
            self.mutex_exists = True
            return hid, 0

        def set_event(self, handle: int) -> bool:
            self.calls.append(f"set:{handle}")
            self.events[handle].set()
            return True

        def wait_for_multiple(self, handles: tuple[int, ...], timeout_ms: int = 0) -> int:
            ev0, ev1 = self.events[handles[0]], self.events[handles[1]]
            while True:
                if ev1.is_set():
                    return WAIT_OBJECT_0 + 1
                if ev0.is_set():
                    ev0.clear()
                    return WAIT_OBJECT_0
                threading.Event().wait(0.01)

        def allow_set_foreground_any(self) -> bool:
            self.calls.append("allow_fg")
            return True

        def release_mutex(self, handle: int) -> bool:
            self.released_mutexes.append(handle)
            return True

        def close_handle(self, handle: int) -> bool:
            self.closed_handles.append(handle)
            return True

    fake_api = _FakeSingletonAPI()
    primary = SingleInstanceGuard(
        mutex_name="Local\\Test_Mutex",
        event_name="Local\\Test_Event",
        win32_api=fake_api,
    )
    assert primary.acquire_or_signal_existing() is True

    activated = threading.Event()
    primary.start_listener(activated.set)

    secondary = SingleInstanceGuard(
        mutex_name="Local\\Test_Mutex",
        event_name="Local\\Test_Event",
        win32_api=fake_api,
    )
    assert secondary.acquire_or_signal_existing() is False
    assert "allow_fg" in fake_api.calls
    assert activated.wait(timeout=2.0)

    primary.close()
    primary.close()  # idempotent
    assert len(fake_api.released_mutexes) == 1
