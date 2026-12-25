"""Entry point for Padn1ty desktop application."""

from __future__ import annotations

import ctypes
import sys
import threading
import traceback
from pathlib import Path
from typing import Any

from . import APP_NAME
from .core.settings import get_app_data_dir
from .core.tray import SingleInstanceGuard, SystemTrayIcon, focus_window_by_title


def _app_dir() -> Path:
    candidate = Path(__file__).resolve().parent
    if (candidate / "web" / "index.html").is_file():
        return candidate
    exe_app = Path(sys.executable).resolve().parent / "app"
    if (exe_app / "web" / "index.html").is_file():
        return exe_app
    return candidate


def _icon_path() -> Path:
    return _app_dir() / "assets" / "icon.ico"


def _get_logical_work_area() -> tuple[int, int, int, int]:
    """Return (left, top, width, height) of the primary monitor work area in 96-DPI logical pixels."""
    fallback = (0, 0, 1440, 900)
    if not sys.platform.startswith("win"):
        return fallback
    try:
        from ctypes import wintypes

        rect = wintypes.RECT()
        ok = ctypes.windll.user32.SystemParametersInfoW(0x0030, 0, ctypes.byref(rect), 0)
        if not ok:
            return fallback

        scale = 1.0
        try:
            awareness = ctypes.c_int(0)
            res = ctypes.windll.shcore.GetProcessDpiAwareness(0, ctypes.byref(awareness))
            if res == 0 and awareness.value != 0:
                dpi = ctypes.windll.user32.GetDpiForSystem()
                if dpi and dpi > 0:
                    scale = float(dpi) / 96.0
        except Exception:
            scale = 1.0

        left = int(round(rect.left / scale))
        top = int(round(rect.top / scale))
        right = int(round(rect.right / scale))
        bottom = int(round(rect.bottom / scale))
        width = right - left
        height = bottom - top
        if width <= 0 or height <= 0:
            return fallback
        return (left, top, width, height)
    except Exception:
        return fallback


def _compute_initial_window_geometry(
    work_area: tuple[int, int, int, int] | None = None,
) -> dict[str, Any]:
    """Compute a comfortable centered window size and position inside the monitor work area."""
    left, top, work_w, work_h = work_area if work_area is not None else _get_logical_work_area()
    width = min(1160, max(920, int(work_w * 0.78)))
    if work_w < width:
        width = work_w
    height = min(720, max(600, int(work_h * 0.82)))
    if work_h < height:
        height = work_h
    min_w = min(920, width)
    min_h = min(600, height)
    x = left + max(0, (work_w - width) // 2)
    y = top + max(0, (work_h - height) // 2)
    return {
        "x": x,
        "y": y,
        "width": width,
        "height": height,
        "min_size": (min_w, min_h),
    }


def _wire_tray_lifecycle(
    window: Any,
    api: Any,
    icon_path: Path,
    *,
    tray_cls: type[SystemTrayIcon] = SystemTrayIcon,
) -> SystemTrayIcon:
    quitting = threading.Event()
    tray_ref: list[SystemTrayIcon | None] = [None]

    def _on_tray_show() -> None:
        try:
            window.show()
        except Exception:
            pass
        try:
            window.restore()
        except Exception:
            pass
        try:
            focus_window_by_title(APP_NAME)
        except Exception:
            pass

    def _on_tray_quit() -> None:
        quitting.set()
        tray_inst = tray_ref[0]
        if tray_inst is not None:
            tray_inst.stop()
        try:
            window.destroy()
        except Exception:
            pass

    def _on_minimize_now() -> None:
        try:
            window.hide()
        except Exception:
            pass

    def _on_window_closing() -> bool | None:
        if getattr(api._settings, "minimize_to_tray", False) and not quitting.is_set():
            if hasattr(window, "evaluate_js"):
                def _open_prompt() -> None:
                    try:
                        window.evaluate_js(
                            "window.__padn1tyOpenClosePrompt && window.__padn1tyOpenClosePrompt()"
                        )
                    except Exception:
                        _on_minimize_now()

                threading.Thread(target=_open_prompt, daemon=True).start()
                return False
            _on_minimize_now()
            return False
        quitting.set()
        tray_inst = tray_ref[0]
        if tray_inst is not None:
            tray_inst.stop()
        api.shutdown()
        return None

    if hasattr(api, "attach_tray_callbacks"):
        api.attach_tray_callbacks(_on_minimize_now, _on_tray_quit)

    tray = tray_cls(
        icon_path=icon_path,
        tooltip=APP_NAME,
        on_show=_on_tray_show,
        on_quit=_on_tray_quit,
    )
    tray_ref[0] = tray
    window.events.closing += _on_window_closing
    return tray


def _run_webview() -> int:
    guard = SingleInstanceGuard()
    if not guard.acquire_or_signal_existing():
        return 0

    try:
        import webview

        from .web_bridge import KeyLinkerApi

        web_index = _app_dir() / "web" / "index.html"
        api = KeyLinkerApi(start_monitor=True)
        bg = "#0B0D10" if api._settings.theme == "dark" else "#F6F8FA"
        geom = _compute_initial_window_geometry()
        window = webview.create_window(
            APP_NAME,
            url=web_index.as_uri(),
            js_api=api,
            x=geom["x"],
            y=geom["y"],
            width=geom["width"],
            height=geom["height"],
            min_size=geom["min_size"],
            background_color=bg,
        )
        api.attach_window(window)
        if sys.platform.startswith("win"):
            try:
                ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("aVan1ty.Padn1ty")
            except Exception:
                pass
        icon_ico = _icon_path()
        tray = _wire_tray_lifecycle(window, api, icon_ico)
        guard.start_listener(tray.trigger_show)
        try:
            tray.start()
            gui = "edgechromium" if sys.platform.startswith("win") else None
            webview.start(gui=gui, icon=str(icon_ico) if icon_ico.is_file() else None)
        finally:
            tray.stop()
            api.shutdown()
        return 0
    finally:
        guard.close()


def main() -> int:
    try:
        return _run_webview()
    except Exception:
        tb = traceback.format_exc()
        log_path = get_app_data_dir() / "crash.log"
        try:
            log_path.parent.mkdir(parents=True, exist_ok=True)
            log_path.write_text(tb, encoding="utf-8")
        except Exception:
            pass
        if sys.platform.startswith("win"):
            try:
                ctypes.windll.user32.MessageBoxW(
                    0,
                    f"{APP_NAME} failed to start.\n\nDetails saved to:\n{log_path}\n\n{tb[:600]}",
                    f"{APP_NAME} Startup Error",
                    0x10,
                )
            except Exception:
                pass
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
