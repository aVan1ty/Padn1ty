"""Build Padn1ty Windows standalone native executable with Nuitka and package Portable .zip."""

from __future__ import annotations

import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app import APP_NAME, __version__  # noqa: E402


def _run(cmd: list[str], cwd: Path | None = None) -> None:
    print(f"> {' '.join(cmd)}")
    subprocess.run(cmd, cwd=str(cwd or ROOT), check=True)


def _stage_and_minify_web(staged_web: Path) -> None:
    if staged_web.exists():
        shutil.rmtree(staged_web)
    shutil.copytree(ROOT / "app" / "web", staged_web)

    npx_cmd = "npx.cmd" if sys.platform.startswith("win") else "npx"
    for js_name in ("views.js", "i18n.js", "app.js"):
        js_file = staged_web / js_name
        _run(
            [
                npx_cmd,
                "--yes",
                "esbuild@0.28.2",
                str(js_file),
                "--minify",
                "--allow-overwrite",
                f"--outfile={js_file}",
            ]
        )


def main() -> int:
    build_dir = ROOT / "build"
    staged_web = build_dir / "staged_web"
    nuitka_out = build_dir / "nuitka"
    dist_dir = ROOT / "dist"
    dist_dir.mkdir(parents=True, exist_ok=True)

    _stage_and_minify_web(staged_web)

    if nuitka_out.exists():
        shutil.rmtree(nuitka_out)

    icon_ico = ROOT / "app" / "assets" / "icon.ico"
    license_src = ROOT / "LICENSE"

    nuitka_cmd = [
        sys.executable,
        "-m",
        "nuitka",
        "--standalone",
        "--assume-yes-for-downloads",
        "--windows-console-mode=disable",
        f"--windows-icon-from-ico={icon_ico}",
        f"--output-filename={APP_NAME}.exe",
        f"--output-dir={nuitka_out}",
        "--company-name=aVan1ty",
        f"--product-name={APP_NAME}",
        f"--file-version={__version__}.0",
        f"--product-version={__version__}.0",
        f"--file-description={APP_NAME} Gamepad Calibration Utility",
        "--copyright=Copyright (c) 2026 aVan1ty (GNU GPLv3).",
        f"--include-data-dir={staged_web}=app/web",
        f"--include-data-dir={ROOT / 'app' / 'assets'}=app/assets",
        "--include-package=app",
        "--include-package=bleak",
        "--include-package=winrt",
        "--include-package-data=winrt:*.pywinrt",
        "--include-module=hid",
        "--include-package=vgamepad",
        "--include-package-data=vgamepad:*.dll",
        "--nofollow-import-to=PySide6",
        "--nofollow-import-to=pytest",
        str(ROOT / "launcher.py"),
    ]
    _run(nuitka_cmd)

    dist_folder = nuitka_out / "launcher.dist"
    if not dist_folder.is_dir():
        raise RuntimeError(f"Expected Nuitka output folder not found: {dist_folder}")

    pywinrt_files = list((dist_folder / "winrt").rglob("*.pywinrt"))
    if len(pywinrt_files) < 8:
        raise RuntimeError(
            f"Expected at least 8 winrt projection tables (*.pywinrt), found {len(pywinrt_files)}"
        )

    hid_bins = list(dist_folder.glob("hid*.pyd"))
    if not hid_bins:
        raise RuntimeError("Expected hidapi extension (hid*.pyd) in Nuitka dist folder.")

    vigem_dlls = list((dist_folder / "vgamepad").rglob("ViGEmClient.dll"))
    if not vigem_dlls:
        raise RuntimeError("Expected ViGEmClient.dll inside vgamepad/ in Nuitka dist folder.")

    if license_src.is_file():
        shutil.copy2(license_src, dist_folder / "LICENSE.txt")

    zip_path = dist_dir / f"{APP_NAME}-v{__version__}-win64-portable.zip"
    if zip_path.exists():
        zip_path.unlink()

    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for file_path in sorted(dist_folder.rglob("*")):
            if file_path.is_file():
                rel = file_path.relative_to(dist_folder)
                zf.write(file_path, arcname=str(Path(APP_NAME) / rel))

    print(f"Built portable release: {zip_path} ({zip_path.stat().st_size / (1024 * 1024):.2f} MB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
