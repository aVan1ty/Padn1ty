"""Tests for the pywebview JS-Python bridge and web frontend assets."""

from __future__ import annotations

import math
from pathlib import Path

from app import __version__
from app.core import profiles, protocol as p, settings as cfg
from app.core.ble_service import ControllerSnapshot
from app.web_bridge import KeyLinkerApi, _snapshot_to_dict


def _circle_samples(turns: int = 2, radius: float = 0.92, steps_per_turn: int = 36):
    pts = []
    for i in range(turns * steps_per_turn):
        ang = 2.0 * math.pi * i / steps_per_turn
        pts.append([round(radius * math.cos(ang), 4), round(radius * math.sin(ang), 4)])
    return pts


def test_web_assets_exist_without_em_dash():
    web_dir = Path(__file__).resolve().parent.parent / "app" / "web"
    assets_dir = Path(__file__).resolve().parent.parent / "app" / "assets"
    for name in ("index.html", "styles.css", "views.js", "i18n.js", "app.js"):
        p = web_dir / name
        assert p.exists(), f"Missing {p}"
        text = p.read_text(encoding="utf-8")
        assert "\u2014" not in text, f"Found forbidden em dash in {name}"
    for icon_path in (web_dir / "icon.png", assets_dir / "icon.png", assets_dir / "icon.ico"):
        assert icon_path.exists(), f"Missing {icon_path}"
        assert icon_path.stat().st_size > 0, f"Empty {icon_path}"
    index_html = (web_dir / "index.html").read_text(encoding="utf-8")
    assert "https://cdn.tailwindcss.com" not in index_html
    assert "https://fonts.googleapis.com" not in index_html
    vendor_dir = web_dir / "vendor"
    assert (vendor_dir / "tailwind.css").stat().st_size > 0
    assert (vendor_dir / "fonts.css").stat().st_size > 0
    assert list((vendor_dir / "fonts").glob("*.woff2"))
    views_text = (web_dir / "views.js").read_text(encoding="utf-8")
    assert "window.APP_VIEWS" in views_text
    for route in (
        "tes-controller",
        "kalibrasi-stik",
        "kalibrasi-trigger",
        "stik-trigger",
        "getaran-tidur",
        "tombol-makro",
        "profil",
        "setelan",
    ):
        assert f'"{route}"' in views_text, f"Missing route view for {route}"


def test_api_init_and_live_state(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "SETTINGS_FILE", tmp_path / "settings.json")
    monkeypatch.setattr(profiles, "PROFILES_DIR", tmp_path / "profiles")
    monkeypatch.setattr(profiles, "BACKUPS_DIR", tmp_path / "backups")
    api = KeyLinkerApi(start_monitor=False)
    try:
        init = api.get_init_state()
        assert init["ok"] is True
        assert init["settings"]["theme"] in ("dark", "light")
        assert len(init["key_options"]) > 10
        assert "default" in init["curve_presets"]
        assert init["app_info"]["name"] == "Padn1ty"
        assert init["app_info"]["version"] == __version__
        assert init["app_info"]["repo_url"] == "https://github.com/aVan1ty/Padn1ty"

        assert KeyLinkerApi._parse_semver("v1.0.1") > KeyLinkerApi._parse_semver("1.0.0")
        assert KeyLinkerApi._parse_semver("v1.0.0") == KeyLinkerApi._parse_semver("1.0.0")
        assert KeyLinkerApi._parse_semver("v2.0.0") > KeyLinkerApi._parse_semver("1.9.9")

        bad_url = api.open_external_url("https://evil.example/payload")
        assert bad_url["ok"] is False
        bad_scheme = api.open_external_url("file:///C:/Windows/System32")
        assert bad_scheme["ok"] is False

        live = api.get_live_state()
        for key in ("connected", "slot", "connected_slots", "transport", "bt_radio", "lx", "ly", "rx", "ry", "lt", "rt", "pressed", "left_stats", "right_stats"):
            assert key in live
        assert isinstance(live["connected_slots"], list)
        assert live["bt_radio"] in {"on", "off", "unsupported", "unknown"}

        assert api.test_rumble(80, 80, 1000)["ok"] is True
        assert api.set_rumble_continuous(True, 80, 80) == {"ok": True, "enabled": True}
        assert api.set_rumble_continuous(False) == {"ok": True, "enabled": False}
    finally:
        api.shutdown()


def test_api_settings_update_persists(tmp_path, monkeypatch):
    settings_path = tmp_path / "settings.json"
    monkeypatch.setattr(cfg, "SETTINGS_FILE", settings_path)
    api = KeyLinkerApi(start_monitor=False)
    try:
        res = api.update_settings({"theme": "light", "language": "en", "refresh_mode": "120", "config_mode": "advance"})
        assert res["ok"] is True
        loaded = cfg.AppSettings.load(settings_path)
        assert loaded.theme == "light"
        assert loaded.language == "en"
        assert loaded.refresh_mode == "120"
        assert loaded.config_mode == "advance"
    finally:
        api.shutdown()


def test_api_stick_and_trigger_calibration_offline(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "SETTINGS_FILE", tmp_path / "settings.json")
    api = KeyLinkerApi(start_monitor=False)
    try:
        rest = [[0.01, -0.01]] * 20
        rot = _circle_samples(turns=2, radius=0.92)
        s_res = api.compute_and_apply_stick_cal(rest, rot, rest, rot, apply_to_controller=False)
        assert s_res["ok"] is True
        assert s_res["applied"] is False
        assert "outer_preserved" in s_res["left"]
        assert "outer_preserved" in s_res["right"]
        assert 4 <= s_res["left"]["curve"]["inner_deadzone"] <= 25
        assert 50 <= s_res["right"]["curve"]["outer_deadzone"] <= 96

        t_res = api.compute_and_apply_trigger_cal(
            [0.01, 0.02], [0.98, 0.99, 0.97],
            [0.00, 0.01], [0.95, 0.96, 0.94],
            apply_to_controller=False,
        )
        assert t_res["ok"] is True
        assert t_res["applied"] is False
        assert t_res["lt"]["outer_preserved"] is True
        assert t_res["rt"]["outer_preserved"] is False
        assert t_res["lt"]["curve"]["max_progress"] == 200
        assert t_res["rt"]["curve"]["outer_deadzone"] >= 100
    finally:
        api.shutdown()


def test_api_stick_calibration_preserves_snapshot_optimal_outer(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "SETTINGS_FILE", tmp_path / "settings.json")
    api = KeyLinkerApi(start_monitor=False)
    try:
        info = p.DeviceInfo(
            vid="1017",
            pid="201d",
            version="1.33",
            device_id=0,
            mode=2,
            sensor=1,
            raw_generation=2,
            record=b"",
        )
        api._snapshot = ControllerSnapshot(
            address="98:B6:ED:00:00:01",
            advertised_name="GW1135",
            device_name="GW1135",
            device_info=info,
            capabilities=p.Capabilities(1, 1, 1, 0, 1, 1, 0, 0, 0, 1),
            sticks=[
                p.Curve(inner_deadzone=6, outer_raw=33, point1=(95, 80), point2=(180, 165)),
                p.Curve(inner_deadzone=5, outer_raw=40, point1=(97, 77), point2=(182, 162)),
            ],
        )
        rest = [[0.0, 0.0]] * 20
        rot = _circle_samples(turns=2, radius=1.0)
        res = api.compute_and_apply_stick_cal(rest, rot, rest, rot, apply_to_controller=False)
        assert res["ok"] is True
        assert res["left"]["outer_preserved"] is True
        assert res["right"]["outer_preserved"] is True
        assert res["left"]["curve"]["outer_deadzone"] == 67
        assert res["right"]["curve"]["outer_deadzone"] == 60
    finally:
        api.shutdown()


def test_snapshot_to_dict_uses_protocol_product_name():
    info = p.DeviceInfo(
        vid="1017",
        pid="201d",
        version="1.33",
        device_id=0,
        mode=2,
        sensor=1,
        raw_generation=2,
        record=b"",
    )
    snap = ControllerSnapshot(
        address="98:B6:ED:00:00:01",
        advertised_name="GW1135",
        device_name="GW1135",
        device_info=info,
        capabilities=p.Capabilities(1, 1, 1, 0, 1, 1, 0, 0, 0, 1),
    )
    out = _snapshot_to_dict(snap)
    assert out["product_name"]
    assert out["device_name"] == out["product_name"]
    assert out["firmware"] == "1.33"
    prof = snap.to_profile("test_backup")
    assert prof.profile_name == "test_backup"
