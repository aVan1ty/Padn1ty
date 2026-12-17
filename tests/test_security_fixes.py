"""Regression tests for the security audit fixes."""

from pathlib import Path

import pytest

from app.core import ble_service, profiles
from app.core.xinput_monitor import _load_xinput_dll
from app.web_bridge import KeyLinkerApi

ROOT = Path(__file__).resolve().parent.parent


def test_external_url_allowlist_is_exact_repo():
    ok = KeyLinkerApi._is_allowed_external_url
    assert ok("https://github.com/aVan1ty/Padn1ty")
    assert ok("https://github.com/aVan1ty/Padn1ty/releases/latest")
    assert not ok("https://github.com/aVan1ty/Padn1ty-evil/releases")
    assert not ok("https://github.com/aVan1ty/Padn1tyEvil")
    assert not ok("http://github.com/aVan1ty/Padn1ty")
    assert not ok("https://github.com.evil.example/aVan1ty/Padn1ty")
    assert not ok("https://evil.example/aVan1ty/Padn1ty")
    assert not ok("not a url")


def test_profile_path_restricted_to_app_dirs(tmp_path, monkeypatch):
    profiles_dir = tmp_path / "profiles"
    backups_dir = tmp_path / "backups"
    profiles_dir.mkdir()
    backups_dir.mkdir()
    monkeypatch.setattr(profiles, "PROFILES_DIR", profiles_dir)
    monkeypatch.setattr(profiles, "BACKUPS_DIR", backups_dir)

    inside = profiles_dir / "mine.json"
    inside.write_text("{}")
    assert KeyLinkerApi._resolve_profile_path(str(inside)) == inside.resolve()

    backup = backups_dir / "mac" / "orig_snapshot.json"
    backup.parent.mkdir()
    backup.write_text("{}")
    assert KeyLinkerApi._resolve_profile_path(str(backup)) == backup.resolve()

    outside = tmp_path / "secret.json"
    outside.write_text("{}")
    with pytest.raises(ValueError):
        KeyLinkerApi._resolve_profile_path(str(outside))
    with pytest.raises(ValueError):
        KeyLinkerApi._resolve_profile_path(str(profiles_dir / ".." / "secret.json"))
    with pytest.raises(ValueError):
        KeyLinkerApi._resolve_profile_path(str(profiles_dir / "notes.txt"))


def test_bleak_scanner_is_imported():
    assert hasattr(ble_service, "BleakScanner")


def test_xinput_dll_load_never_raises():
    # On non-Windows this returns None instead of AttributeError.
    _load_xinput_dll()


def test_frontend_escapes_untrusted_fields_and_has_csp():
    app_js = (ROOT / "app" / "web" / "app.js").read_text(encoding="utf-8")
    for needle in (
        "escHtml(p.profile_name)",
        "escHtml(p.description || p.filename)",
        "escHtml(p.path)",
        "escHtml(b.filename)",
        "escHtml(b.path)",
        "escHtml(d.name)",
        "escHtml(d.address)",
    ):
        assert needle in app_js, needle
    index_html = (ROOT / "app" / "web" / "index.html").read_text(encoding="utf-8")
    assert "Content-Security-Policy" in index_html


def test_profile_values_are_range_validated():
    with pytest.raises(ValueError):
        profiles.ControllerProfile.from_dict(
            {"profile_name": "x", "motor": {"left_pct": 999, "right_pct": 50}}
        )
    with pytest.raises(ValueError):
        profiles.ControllerProfile.from_dict(
            {"profile_name": "x", "remappings": {"1": 999}}
        )
    with pytest.raises(ValueError):
        profiles.ControllerProfile.from_dict(
            {"profile_name": "x", "macros": {"99": {"sequence": "A", "loop_ms": 0}}}
        )


def test_profile_name_collision_does_not_overwrite(tmp_path):
    a = profiles.ControllerProfile(profile_name="Profil A")
    b = profiles.ControllerProfile(profile_name="Profil_A")
    pa = profiles.save_profile(a, directory=tmp_path)
    pb = profiles.save_profile(b, directory=tmp_path)
    assert pa != pb
    assert profiles.load_profile(pa).profile_name == "Profil A"
    assert profiles.load_profile(pb).profile_name == "Profil_A"


def test_list_profiles_skips_oversized_files(tmp_path):
    (tmp_path / "big.json").write_text('{"profile_name": "' + "x" * 1_100_000 + '"}')
    (tmp_path / "ok.json").write_text('{"profile_name": "ok"}')
    names = [p.profile_name for _, p in profiles.list_profiles(directory=tmp_path)]
    assert names == ["ok"]


def test_changekey_payload_rejects_out_of_range():
    from app.core import protocol as proto

    with pytest.raises(ValueError):
        proto.build_changekey_payload([1], [256])
    with pytest.raises(ValueError):
        proto.parse(b"\x01\x02")


def test_prewrite_backups_do_not_collide(tmp_path):
    prof = profiles.ControllerProfile(profile_name="auto_prewrite_backup")
    first = profiles.save_prewrite_backup("AA:BB:CC:DD:EE:FF", prof, directory=tmp_path)
    second = profiles.save_prewrite_backup("AA:BB:CC:DD:EE:FF", prof, directory=tmp_path)
    third = profiles.save_prewrite_backup("AA:BB:CC:DD:EE:FF", prof, directory=tmp_path)
    assert len({first, second, third}) == 3
