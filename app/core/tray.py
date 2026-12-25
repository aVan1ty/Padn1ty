"""Pure stdlib + ctypes Windows System Tray icon for Padn1ty.

Uses Win32 ``Shell_NotifyIconW``, a hidden message window, and
``CreatePopupMenu`` with zero third-party dependencies so Nuitka builds stay
clean. On non-Windows platforms or headless/test environments, all operations
degrade safely to no-ops.
"""

from __future__ import annotations

import ctypes
import sys
import threading
from pathlib import Path
from typing import Any, Callable

# Win32 window & tray message constants
WM_NULL = 0x0000
WM_DESTROY = 0x0002
WM_CLOSE = 0x0010
WM_COMMAND = 0x0111
WM_USER = 0x0400
WM_TRAYICON = WM_USER + 20

WM_LBUTTONUP = 0x0202
WM_LBUTTONDBLCLK = 0x0203
WM_RBUTTONUP = 0x0205
WM_CONTEXTMENU = 0x007B

# Shell_NotifyIcon constants
NIM_ADD = 0x00000000
NIM_MODIFY = 0x00000001
NIM_DELETE = 0x00000002

NIF_MESSAGE = 0x00000001
NIF_ICON = 0x00000002
NIF_TIP = 0x00000004

# Icon loading constants
IMAGE_ICON = 1
LR_LOADFROMFILE = 0x00000010
LR_DEFAULTSIZE = 0x00000040
IDI_APPLICATION = 32512

# Popup menu constants
MF_STRING = 0x00000000
MF_SEPARATOR = 0x00000800
TPM_LEFTALIGN = 0x0000
TPM_RIGHTBUTTON = 0x0002
TPM_NONOTIFY = 0x0080
TPM_RETURNCMD = 0x0100

# Tray menu command IDs
ID_TRAY_SHOW = 1001
ID_TRAY_QUIT = 1002

# Single-instance & window activation constants
ERROR_ALREADY_EXISTS = 183
WAIT_OBJECT_0 = 0x00000000
INFINITE = 0xFFFFFFFF
ASFW_ANY = 0xFFFFFFFF
SW_RESTORE = 9

# 64-bit safe ctypes aliases
LRESULT = ctypes.c_ssize_t
WPARAM = ctypes.c_size_t
LPARAM = ctypes.c_ssize_t
HANDLE = ctypes.c_void_p
HWND = ctypes.c_void_p
HINSTANCE = ctypes.c_void_p
HICON = ctypes.c_void_p
HCURSOR = ctypes.c_void_p
HBRUSH = ctypes.c_void_p
HMENU = ctypes.c_void_p
ATOM = ctypes.c_ushort

_FUNC_TYPE = getattr(ctypes, "WINFUNCTYPE", ctypes.CFUNCTYPE)
WNDPROC = _FUNC_TYPE(LRESULT, HWND, ctypes.c_uint, WPARAM, LPARAM)


class POINT(ctypes.Structure):
    _fields_ = [
        ("x", ctypes.c_long),
        ("y", ctypes.c_long),
    ]


class MSG(ctypes.Structure):
    _fields_ = [
        ("hwnd", HWND),
        ("message", ctypes.c_uint),
        ("wParam", WPARAM),
        ("lParam", LPARAM),
        ("time", ctypes.c_uint32),
        ("pt", POINT),
        ("lPrivate", ctypes.c_uint32),
    ]


class WNDCLASSEXW(ctypes.Structure):
    _fields_ = [
        ("cbSize", ctypes.c_uint),
        ("style", ctypes.c_uint),
        ("lpfnWndProc", WNDPROC),
        ("cbClsExtra", ctypes.c_int),
        ("cbWndExtra", ctypes.c_int),
        ("hInstance", HINSTANCE),
        ("hIcon", HICON),
        ("hCursor", HCURSOR),
        ("hbrBackground", HBRUSH),
        ("lpszMenuName", ctypes.c_wchar_p),
        ("lpszClassName", ctypes.c_wchar_p),
        ("hIconSm", HICON),
    ]


class GUID(ctypes.Structure):
    _fields_ = [
        ("Data1", ctypes.c_uint32),
        ("Data2", ctypes.c_uint16),
        ("Data3", ctypes.c_uint16),
        ("Data4", ctypes.c_ubyte * 8),
    ]


class NOTIFYICONDATAW(ctypes.Structure):
    _fields_ = [
        ("cbSize", ctypes.c_uint32),
        ("hWnd", HWND),
        ("uID", ctypes.c_uint32),
        ("uFlags", ctypes.c_uint32),
        ("uCallbackMessage", ctypes.c_uint32),
        ("hIcon", HICON),
        ("szTip", ctypes.c_wchar * 128),
        ("dwState", ctypes.c_uint32),
        ("dwStateMask", ctypes.c_uint32),
        ("szInfo", ctypes.c_wchar * 256),
        ("uVersion", ctypes.c_uint32),
        ("szInfoTitle", ctypes.c_wchar * 64),
        ("dwInfoFlags", ctypes.c_uint32),
        ("guidItem", GUID),
        ("hBalloonIcon", HICON),
    ]


class _Win32TrayAPI:
    """Thin typed wrapper around kernel32/user32/shell32 for 64-bit safety and testability."""

    def __init__(self) -> None:
        self.kernel32 = ctypes.windll.kernel32
        self.user32 = ctypes.windll.user32
        self.shell32 = ctypes.windll.shell32
        self._configure_signatures()

    def _configure_signatures(self) -> None:
        k32 = self.kernel32
        u32 = self.user32
        s32 = self.shell32

        k32.GetModuleHandleW.argtypes = [ctypes.c_wchar_p]
        k32.GetModuleHandleW.restype = HINSTANCE

        u32.RegisterClassExW.argtypes = [ctypes.POINTER(WNDCLASSEXW)]
        u32.RegisterClassExW.restype = ATOM

        u32.UnregisterClassW.argtypes = [ctypes.c_wchar_p, HINSTANCE]
        u32.UnregisterClassW.restype = ctypes.c_int

        u32.CreateWindowExW.argtypes = [
            ctypes.c_uint32,
            ctypes.c_wchar_p,
            ctypes.c_wchar_p,
            ctypes.c_uint32,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_int,
            HWND,
            HMENU,
            HINSTANCE,
            ctypes.c_void_p,
        ]
        u32.CreateWindowExW.restype = HWND

        u32.DestroyWindow.argtypes = [HWND]
        u32.DestroyWindow.restype = ctypes.c_int

        u32.DefWindowProcW.argtypes = [HWND, ctypes.c_uint, WPARAM, LPARAM]
        u32.DefWindowProcW.restype = LRESULT

        u32.PostMessageW.argtypes = [HWND, ctypes.c_uint, WPARAM, LPARAM]
        u32.PostMessageW.restype = ctypes.c_int

        u32.PostQuitMessage.argtypes = [ctypes.c_int]
        u32.PostQuitMessage.restype = None

        u32.GetMessageW.argtypes = [ctypes.POINTER(MSG), HWND, ctypes.c_uint, ctypes.c_uint]
        u32.GetMessageW.restype = ctypes.c_int

        u32.TranslateMessage.argtypes = [ctypes.POINTER(MSG)]
        u32.TranslateMessage.restype = ctypes.c_int

        u32.DispatchMessageW.argtypes = [ctypes.POINTER(MSG)]
        u32.DispatchMessageW.restype = LRESULT

        u32.LoadImageW.argtypes = [
            HINSTANCE,
            ctypes.c_wchar_p,
            ctypes.c_uint,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_uint,
        ]
        u32.LoadImageW.restype = HICON

        u32.LoadIconW.argtypes = [HINSTANCE, ctypes.c_void_p]
        u32.LoadIconW.restype = HICON

        u32.DestroyIcon.argtypes = [HICON]
        u32.DestroyIcon.restype = ctypes.c_int

        u32.CreatePopupMenu.argtypes = []
        u32.CreatePopupMenu.restype = HMENU

        u32.AppendMenuW.argtypes = [HMENU, ctypes.c_uint, ctypes.c_size_t, ctypes.c_wchar_p]
        u32.AppendMenuW.restype = ctypes.c_int

        u32.DestroyMenu.argtypes = [HMENU]
        u32.DestroyMenu.restype = ctypes.c_int

        u32.GetCursorPos.argtypes = [ctypes.POINTER(POINT)]
        u32.GetCursorPos.restype = ctypes.c_int

        u32.SetForegroundWindow.argtypes = [HWND]
        u32.SetForegroundWindow.restype = ctypes.c_int

        u32.TrackPopupMenu.argtypes = [
            HMENU,
            ctypes.c_uint,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_int,
            HWND,
            ctypes.c_void_p,
        ]
        u32.TrackPopupMenu.restype = ctypes.c_int

        s32.Shell_NotifyIconW.argtypes = [ctypes.c_uint32, ctypes.POINTER(NOTIFYICONDATAW)]
        s32.Shell_NotifyIconW.restype = ctypes.c_int

    def get_module_handle(self) -> Any:
        return self.kernel32.GetModuleHandleW(None)

    def register_class(self, wc: WNDCLASSEXW) -> int:
        return int(self.user32.RegisterClassExW(ctypes.byref(wc)) or 0)

    def unregister_class(self, class_name: str, hinst: Any) -> bool:
        return bool(self.user32.UnregisterClassW(class_name, hinst))

    def create_window(self, class_name: str, title: str, hinst: Any) -> Any:
        return self.user32.CreateWindowExW(
            0, class_name, title, 0, 0, 0, 0, 0, None, None, hinst, None
        )

    def destroy_window(self, hwnd: Any) -> bool:
        return bool(self.user32.DestroyWindow(hwnd))

    def def_window_proc(self, hwnd: Any, msg: int, wparam: int, lparam: int) -> int:
        return int(self.user32.DefWindowProcW(hwnd, msg, wparam, lparam))

    def post_message(self, hwnd: Any, msg: int, wparam: int = 0, lparam: int = 0) -> bool:
        return bool(self.user32.PostMessageW(hwnd, msg, wparam, lparam))

    def post_quit_message(self, code: int = 0) -> None:
        self.user32.PostQuitMessage(code)

    def get_message(self, msg: MSG) -> int:
        return int(self.user32.GetMessageW(ctypes.byref(msg), None, 0, 0))

    def translate_message(self, msg: MSG) -> None:
        self.user32.TranslateMessage(ctypes.byref(msg))

    def dispatch_message(self, msg: MSG) -> None:
        self.user32.DispatchMessageW(ctypes.byref(msg))

    def load_icon_from_file(self, path: str) -> Any:
        return self.user32.LoadImageW(
            None,
            path,
            IMAGE_ICON,
            0,
            0,
            LR_LOADFROMFILE | LR_DEFAULTSIZE,
        )

    def load_default_icon(self) -> Any:
        return self.user32.LoadIconW(None, ctypes.c_void_p(IDI_APPLICATION))

    def destroy_icon(self, hicon: Any) -> bool:
        return bool(self.user32.DestroyIcon(hicon))

    def shell_notify_icon(self, message: int, nid: NOTIFYICONDATAW) -> bool:
        return bool(self.shell32.Shell_NotifyIconW(message, ctypes.byref(nid)))

    def show_popup_menu(self, hwnd: Any) -> int:
        hmenu = self.user32.CreatePopupMenu()
        if not hmenu:
            return 0
        try:
            self.user32.AppendMenuW(hmenu, MF_STRING, ID_TRAY_SHOW, "Buka Padn1ty")
            self.user32.AppendMenuW(hmenu, MF_SEPARATOR, 0, None)
            self.user32.AppendMenuW(hmenu, MF_STRING, ID_TRAY_QUIT, "Keluar")
            pt = POINT()
            self.user32.GetCursorPos(ctypes.byref(pt))
            self.user32.SetForegroundWindow(hwnd)
            cmd = int(
                self.user32.TrackPopupMenu(
                    hmenu,
                    TPM_LEFTALIGN | TPM_RIGHTBUTTON | TPM_RETURNCMD | TPM_NONOTIFY,
                    pt.x,
                    pt.y,
                    0,
                    hwnd,
                    None,
                )
            )
            self.user32.PostMessageW(hwnd, WM_NULL, 0, 0)
            return cmd
        finally:
            self.user32.DestroyMenu(hmenu)


class SystemTrayIcon:
    """Windows System Tray icon running a hidden Win32 message loop in a daemon thread."""

    def __init__(
        self,
        icon_path: Path | str | None,
        tooltip: str,
        on_show: Callable[[], None],
        on_quit: Callable[[], None],
        *,
        enabled: bool | None = None,
        win32_api: Any | None = None,
    ) -> None:
        self._icon_path = Path(icon_path) if icon_path is not None else None
        self._tooltip = (tooltip or "Padn1ty")[:127]
        self._on_show = on_show
        self._on_quit = on_quit
        self._enabled = (sys.platform == "win32") if enabled is None else bool(enabled)
        self._win32_api = win32_api

        self._lock = threading.Lock()
        self._ready = threading.Event()
        self._thread: threading.Thread | None = None
        self._hwnd: Any = None
        self._hinst: Any = None
        self._hicon: Any = None
        self._owns_hicon = False
        self._icon_added = False
        self._class_registered = False
        self._stop_requested = False
        self._wnd_proc_ref: Any = None
        self._class_name = f"Padn1tyTrayWindow_{id(self)}"

    @property
    def is_running(self) -> bool:
        thread = self._thread
        return bool(thread is not None and thread.is_alive())

    @property
    def icon_added(self) -> bool:
        return self._icon_added

    def start(self) -> bool:
        """Start the tray daemon thread. Safe no-op when disabled or non-Windows."""
        if not self._enabled:
            return False
        with self._lock:
            if self._thread is not None and self._thread.is_alive():
                return self._icon_added
            self._stop_requested = False
            self._ready.clear()
            thread = threading.Thread(
                target=self._run_loop,
                name="padn1ty-tray",
                daemon=True,
            )
            self._thread = thread
            thread.start()
        self._ready.wait(timeout=2.0)
        return self._icon_added

    def stop(self) -> None:
        """Stop the tray loop and remove the icon. Safe to call multiple times."""
        with self._lock:
            self._stop_requested = True
            hwnd = self._hwnd
            api = self._win32_api
            thread = self._thread

        if hwnd and api is not None:
            try:
                api.post_message(hwnd, WM_CLOSE, 0, 0)
            except Exception:
                pass

        if thread is not None and thread.is_alive() and thread is not threading.current_thread():
            thread.join(timeout=2.0)

        with self._lock:
            if self._thread is thread and (thread is None or not thread.is_alive()):
                self._thread = None

    def _invoke_callback(self, callback: Callable[[], None] | None) -> None:
        if callback is None:
            return
        try:
            callback()
        except Exception:
            pass

    def _handle_menu_command(self, cmd_id: int) -> None:
        if cmd_id == ID_TRAY_SHOW:
            self._invoke_callback(self._on_show)
        elif cmd_id == ID_TRAY_QUIT:
            self._invoke_callback(self._on_quit)

    def trigger_show(self) -> None:
        """Safely invoke the configured show callback from any thread."""
        self._invoke_callback(self._on_show)

    def _handle_tray_event(self, hwnd: Any, event_code: int, api: Any) -> None:
        if event_code in (WM_LBUTTONUP, WM_LBUTTONDBLCLK):
            self._invoke_callback(self._on_show)
        elif event_code in (WM_RBUTTONUP, WM_CONTEXTMENU):
            cmd = 0
            try:
                cmd = int(api.show_popup_menu(hwnd) or 0)
            except Exception:
                cmd = 0
            if cmd:
                self._handle_menu_command(cmd)

    def _make_nid(self, hwnd: Any, hicon: Any = None, flags: int = 0) -> NOTIFYICONDATAW:
        nid = NOTIFYICONDATAW()
        nid.cbSize = ctypes.sizeof(NOTIFYICONDATAW)
        nid.hWnd = hwnd
        nid.uID = 1
        nid.uFlags = flags
        nid.uCallbackMessage = WM_TRAYICON
        nid.hIcon = hicon
        nid.szTip = self._tooltip
        return nid

    def _load_icon(self, api: Any) -> tuple[Any, bool]:
        if self._icon_path is not None:
            try:
                if self._icon_path.is_file():
                    hicon = api.load_icon_from_file(str(self._icon_path))
                    if hicon:
                        return hicon, True
            except Exception:
                pass
        try:
            return api.load_default_icon(), False
        except Exception:
            return None, False

    def _remove_tray_icon(self, api: Any) -> None:
        if not self._icon_added:
            return
        hwnd = self._hwnd
        self._icon_added = False
        if hwnd:
            try:
                nid = self._make_nid(hwnd)
                api.shell_notify_icon(NIM_DELETE, nid)
            except Exception:
                pass

    def _run_loop(self) -> None:
        api = self._win32_api
        if api is None:
            try:
                api = _Win32TrayAPI()
                self._win32_api = api
            except Exception:
                self._ready.set()
                return

        def _wnd_proc(hwnd: Any, msg: int, wparam: int, lparam: int) -> int:
            try:
                if msg == WM_TRAYICON:
                    event_code = int(lparam) & 0xFFFF
                    self._handle_tray_event(hwnd, event_code, api)
                    return 0
                if msg == WM_COMMAND:
                    cmd_id = int(wparam) & 0xFFFF
                    self._handle_menu_command(cmd_id)
                    return 0
                if msg == WM_CLOSE:
                    api.destroy_window(hwnd)
                    return 0
                if msg == WM_DESTROY:
                    self._remove_tray_icon(api)
                    api.post_quit_message(0)
                    return 0
            except Exception:
                return 0
            try:
                return int(api.def_window_proc(hwnd, msg, wparam, lparam))
            except Exception:
                return 0

        self._wnd_proc_ref = WNDPROC(_wnd_proc)
        hwnd = None
        hinst = None
        try:
            hinst = api.get_module_handle()
            self._hinst = hinst

            wc = WNDCLASSEXW()
            wc.cbSize = ctypes.sizeof(WNDCLASSEXW)
            wc.lpfnWndProc = self._wnd_proc_ref
            wc.hInstance = hinst
            wc.lpszClassName = self._class_name

            atom = api.register_class(wc)
            if not atom:
                return
            self._class_registered = True

            hwnd = api.create_window(self._class_name, self._tooltip, hinst)
            if not hwnd:
                return

            with self._lock:
                self._hwnd = hwnd

            hicon, owns_hicon = self._load_icon(api)
            self._hicon = hicon
            self._owns_hicon = owns_hicon

            flags = NIF_MESSAGE | NIF_TIP | (NIF_ICON if hicon else 0)
            nid = self._make_nid(hwnd, hicon=hicon, flags=flags)
            if api.shell_notify_icon(NIM_ADD, nid):
                self._icon_added = True

            self._ready.set()

            if self._stop_requested:
                api.destroy_window(hwnd)
                return

            msg = MSG()
            while not self._stop_requested:
                res = api.get_message(msg)
                if res <= 0:
                    break
                api.translate_message(msg)
                api.dispatch_message(msg)
        except Exception:
            pass
        finally:
            self._ready.set()
            self._remove_tray_icon(api)
            if self._hicon and self._owns_hicon:
                try:
                    api.destroy_icon(self._hicon)
                except Exception:
                    pass
            self._hicon = None
            self._owns_hicon = False
            with self._lock:
                self._hwnd = None
            if self._class_registered:
                try:
                    api.unregister_class(self._class_name, hinst)
                except Exception:
                    pass
                self._class_registered = False
            self._wnd_proc_ref = None


class _Win32SingleInstanceAPI:
    """Thin 64-bit safe Win32 wrapper for single-instance mutex/event and foreground focus."""

    def __init__(self) -> None:
        self.kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
        self.user32 = ctypes.WinDLL("user32", use_last_error=True)
        self._configure_signatures()

    def _configure_signatures(self) -> None:
        k32 = self.kernel32
        u32 = self.user32

        k32.CreateEventW.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_wchar_p]
        k32.CreateEventW.restype = HANDLE

        k32.CreateMutexW.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_wchar_p]
        k32.CreateMutexW.restype = HANDLE

        k32.SetEvent.argtypes = [HANDLE]
        k32.SetEvent.restype = ctypes.c_int

        k32.WaitForMultipleObjects.argtypes = [
            ctypes.c_uint32,
            ctypes.POINTER(HANDLE),
            ctypes.c_int,
            ctypes.c_uint32,
        ]
        k32.WaitForMultipleObjects.restype = ctypes.c_uint32

        k32.ReleaseMutex.argtypes = [HANDLE]
        k32.ReleaseMutex.restype = ctypes.c_int

        k32.CloseHandle.argtypes = [HANDLE]
        k32.CloseHandle.restype = ctypes.c_int

        u32.AllowSetForegroundWindow.argtypes = [ctypes.c_uint32]
        u32.AllowSetForegroundWindow.restype = ctypes.c_int

        u32.FindWindowW.argtypes = [ctypes.c_wchar_p, ctypes.c_wchar_p]
        u32.FindWindowW.restype = HWND

        u32.IsIconic.argtypes = [HWND]
        u32.IsIconic.restype = ctypes.c_int

        u32.ShowWindow.argtypes = [HWND, ctypes.c_int]
        u32.ShowWindow.restype = ctypes.c_int

        u32.SetForegroundWindow.argtypes = [HWND]
        u32.SetForegroundWindow.restype = ctypes.c_int

    def create_event(self, manual_reset: bool, initial_state: bool, name: str | None) -> Any:
        return self.kernel32.CreateEventW(None, int(manual_reset), int(initial_state), name)

    def create_mutex(self, name: str) -> tuple[Any, int]:
        handle = self.kernel32.CreateMutexW(None, 0, name)
        err = ctypes.get_last_error()
        return handle, int(err)

    def set_event(self, handle: Any) -> bool:
        return bool(self.kernel32.SetEvent(handle))

    def wait_for_multiple(self, handles: tuple[Any, ...], timeout_ms: int = INFINITE) -> int:
        count = len(handles)
        arr = (HANDLE * count)(*handles)
        return int(self.kernel32.WaitForMultipleObjects(count, arr, 0, timeout_ms))

    def release_mutex(self, handle: Any) -> bool:
        return bool(self.kernel32.ReleaseMutex(handle))

    def close_handle(self, handle: Any) -> bool:
        return bool(self.kernel32.CloseHandle(handle))

    def allow_set_foreground_any(self) -> bool:
        return bool(self.user32.AllowSetForegroundWindow(ASFW_ANY))

    def find_window(self, title: str) -> Any:
        return self.user32.FindWindowW(None, title)

    def is_iconic(self, hwnd: Any) -> bool:
        return bool(self.user32.IsIconic(hwnd))

    def show_window(self, hwnd: Any, cmd: int) -> bool:
        return bool(self.user32.ShowWindow(hwnd, cmd))

    def set_foreground_window(self, hwnd: Any) -> bool:
        return bool(self.user32.SetForegroundWindow(hwnd))


def focus_window_by_title(title: str, *, win32_api: Any | None = None) -> bool:
    """Restore and focus a top-level window by title. Safe no-op outside Windows."""
    if win32_api is None and not sys.platform.startswith("win"):
        return False
    api = win32_api
    if api is None:
        try:
            api = _Win32SingleInstanceAPI()
        except Exception:
            return False
    try:
        hwnd = api.find_window(title)
        if not hwnd:
            return False
        if api.is_iconic(hwnd):
            api.show_window(hwnd, SW_RESTORE)
        api.set_foreground_window(hwnd)
        return True
    except Exception:
        return False


class SingleInstanceGuard:
    """Ensures only one Padn1ty instance runs and signals the existing tray instance to restore."""

    def __init__(
        self,
        mutex_name: str = "Local\\Padn1ty_SingleInstance_Mutex",
        event_name: str = "Local\\Padn1ty_Activate_Event",
        *,
        enabled: bool | None = None,
        win32_api: Any | None = None,
    ) -> None:
        self._mutex_name = mutex_name
        self._event_name = event_name
        if enabled is None:
            self._enabled = (win32_api is not None) or sys.platform.startswith("win")
        else:
            self._enabled = bool(enabled)
        self._win32_api = win32_api
        self._mutex_handle: Any = None
        self._activate_event: Any = None
        self._stop_event: Any = None
        self._thread: threading.Thread | None = None
        self._closed = False
        self._lock = threading.Lock()

    def _get_api(self) -> Any:
        if self._win32_api is None:
            self._win32_api = _Win32SingleInstanceAPI()
        return self._win32_api

    def acquire_or_signal_existing(self) -> bool:
        """Return True if this process owns the singleton; False after signaling existing instance."""
        if not self._enabled:
            return True
        try:
            api = self._get_api()
            activate_ev = api.create_event(False, False, self._event_name)
            mutex_h, last_err = api.create_mutex(self._mutex_name)
            if not mutex_h:
                if activate_ev:
                    try:
                        api.close_handle(activate_ev)
                    except Exception:
                        pass
                return True
            if last_err == ERROR_ALREADY_EXISTS:
                try:
                    api.allow_set_foreground_any()
                except Exception:
                    pass
                if activate_ev:
                    try:
                        api.set_event(activate_ev)
                    except Exception:
                        pass
                    try:
                        api.close_handle(activate_ev)
                    except Exception:
                        pass
                try:
                    api.close_handle(mutex_h)
                except Exception:
                    pass
                return False
            self._activate_event = activate_ev
            self._mutex_handle = mutex_h
            return True
        except Exception:
            return True

    def start_listener(self, on_activate: Callable[[], None]) -> None:
        """Start background listener waiting for secondary launches to signal activation."""
        if not self._enabled or not self._activate_event:
            return
        with self._lock:
            if self._thread is not None or self._closed:
                return
            try:
                api = self._get_api()
                stop_ev = api.create_event(True, False, None)
                if not stop_ev:
                    return
                self._stop_event = stop_ev
            except Exception:
                return

            activate_ev = self._activate_event

            def _listen() -> None:
                while not self._closed:
                    try:
                        res = api.wait_for_multiple((activate_ev, stop_ev), INFINITE)
                    except Exception:
                        break
                    if res == WAIT_OBJECT_0:
                        try:
                            on_activate()
                        except Exception:
                            pass
                    else:
                        break

            self._thread = threading.Thread(
                target=_listen,
                name="Padn1tySingleInstanceListener",
                daemon=True,
            )
            self._thread.start()

    def close(self) -> None:
        """Idempotently stop listener thread and release OS handles."""
        with self._lock:
            if self._closed:
                return
            self._closed = True
            api = self._win32_api
            stop_ev = self._stop_event
            activate_ev = self._activate_event
            mutex_h = self._mutex_handle
            thread = self._thread
            self._thread = None
            self._stop_event = None
            self._activate_event = None
            self._mutex_handle = None

        if api is not None and stop_ev:
            try:
                api.set_event(stop_ev)
            except Exception:
                pass
        if thread is not None and thread is not threading.current_thread():
            thread.join(timeout=1.0)
        if api is not None:
            for handle in (stop_ev, activate_ev):
                if handle:
                    try:
                        api.close_handle(handle)
                    except Exception:
                        pass
            if mutex_h:
                try:
                    api.release_mutex(mutex_h)
                except Exception:
                    pass
                try:
                    api.close_handle(mutex_h)
                except Exception:
                    pass
