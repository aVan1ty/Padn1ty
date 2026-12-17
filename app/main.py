"""Entry point for Padn1ty desktop application."""

from __future__ import annotations

import ctypes
import sys
import traceback
from pathlib import Path

from . import APP_NAME
from .core.settings import get_app_data_dir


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


def _run_webview() -> int:
    import webview

    from .web_bridge import KeyLinkerApi

    web_index = _app_dir() / "web" / "index.html"
    api = KeyLinkerApi(start_monitor=True)
    bg = "#0B0D10" if api._settings.theme == "dark" else "#F6F8FA"
    window = webview.create_window(
        APP_NAME,
        url=web_index.as_uri(),
        js_api=api,
        width=1280,
        height=820,
        min_size=(1040, 700),
        background_color=bg,
    )
    api.attach_window(window)
    window.events.closing += api.shutdown
    if sys.platform.startswith("win"):
        try:
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("aVan1ty.Padn1ty")
        except Exception:
            pass
    icon_ico = _icon_path()
    try:
        gui = "edgechromium" if sys.platform.startswith("win") else None
        webview.start(gui=gui, icon=str(icon_ico) if icon_ico.is_file() else None)
    finally:
        api.shutdown()
    return 0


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
