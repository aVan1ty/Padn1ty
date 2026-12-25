"""Offline unit tests for DualShock 4 backend service and web_bridge DS4 API."""

from __future__ import annotations

import math
import struct
import zlib

from app.core import ds4_service as ds4, settings as cfg
from app.web_bridge import KeyLinkerApi


def _make_usb_report(
    lx: int = 128,
    ly: int = 128,
    rx: int = 128,
    ry: int = 128,
    b0: int = 0x08,  # neutral d-pad
    b1: int = 0x00,
    b2: int = 0x00,
    lt: int = 0,
    rt: int = 0,
    battery_byte: int = 0x15,  # charging, level 5
) -> bytes:
    buf = bytearray(64)
    buf[0] = 0x01
    buf[1] = lx
    buf[2] = ly
    buf[3] = rx
    buf[4] = ry
    buf[5] = b0
    buf[6] = b1
    buf[7] = b2
    buf[8] = lt
    buf[9] = rt
    buf[30] = battery_byte
    return bytes(buf)


def _make_bt_report(
    lx: int = 128,
    ly: int = 128,
    rx: int = 128,
    ry: int = 128,
    b0: int = 0x08,
    b1: int = 0x00,
    b2: int = 0x00,
    lt: int = 0,
    rt: int = 0,
    battery_byte: int = 0x07,  # discharging, level 7
) -> bytes:
    buf = bytearray(78)
    buf[0] = 0x11
    buf[1] = 0xC0
    buf[2] = 0x00
    buf[3] = lx
    buf[4] = ly
    buf[5] = rx
    buf[6] = ry
    buf[7] = b0
    buf[8] = b1
    buf[9] = b2
    buf[10] = lt
    buf[11] = rt
    buf[32] = battery_byte
    return bytes(buf)


def test_parse_usb_report_sticks_triggers_buttons_battery():
    raw = _make_usb_report(
        lx=0,
        ly=0,       # DS4 raw 0 = UP -> normalized +1.0
        rx=255,
        ry=255,     # DS4 raw 255 = DOWN -> normalized -1.0
        b0=0x00 | 0x10 | 0x20,  # dpad_up + square + cross
        b1=0x01 | 0x20 | 0x40,  # l1 + options + l3
        b2=0x01 | 0x02,         # ps + touchpad
        lt=128,
        rt=255,
        battery_byte=0x1A,      # charging, level 10 -> 100%
    )
    snap = ds4.parse_ds4_report(raw)
    assert snap is not None
    assert snap.connected is True
    assert snap.connection_type == "usb"
    assert snap.lx == -1.0
    assert snap.ly == 1.0
    assert snap.rx == 1.0
    assert snap.ry == -1.0
    assert math.isclose(snap.lt, 128 / 255.0, abs_tol=1e-4)
    assert snap.rt == 1.0
    assert snap.battery_pct == 100
    assert snap.charging is True

    assert snap.buttons["dpad_up"] is True
    assert snap.buttons["dpad_down"] is False
    assert snap.buttons["square"] is True
    assert snap.buttons["cross"] is True
    assert snap.buttons["circle"] is False
    assert snap.buttons["triangle"] is False
    assert snap.buttons["l1"] is True
    assert snap.buttons["options"] is True
    assert snap.buttons["l3"] is True
    assert snap.buttons["ps"] is True
    assert snap.buttons["touchpad"] is True


def test_parse_bt_report_offset_and_dpad():
    raw = _make_bt_report(
        lx=255,
        ly=127,
        rx=0,
        ry=0,
        b0=0x03 | 0x40 | 0x80,  # dpad SE (down+right) + circle + triangle
        b1=0x02 | 0x04 | 0x08 | 0x10 | 0x80,  # r1 + l2_btn + r2_btn + share + r3
        b2=0x00,
        lt=64,
        rt=191,
        battery_byte=0x06,  # discharging, level 6 -> 65%
    )
    snap = ds4.parse_ds4_report(raw)
    assert snap is not None
    assert snap.connection_type == "bluetooth"
    assert snap.lx == 1.0
    assert snap.ry == 1.0
    assert snap.charging is False
    assert snap.battery_pct == 65
    assert snap.buttons["dpad_down"] is True
    assert snap.buttons["dpad_right"] is True
    assert snap.buttons["dpad_up"] is False
    assert snap.buttons["dpad_left"] is False
    assert snap.buttons["circle"] is True
    assert snap.buttons["triangle"] is True
    assert snap.buttons["r1"] is True
    assert snap.buttons["l2_btn"] is True
    assert snap.buttons["r2_btn"] is True
    assert snap.buttons["share"] is True
    assert snap.buttons["r3"] is True
    assert snap.buttons["ps"] is False


def test_parse_bt_basic_0x01_preserves_bluetooth_and_no_bogus_battery():
    # Windows hidapi zero-pads basic BT 0x01 report to 547 bytes; byte 30 is 0x00.
    buf = bytearray(547)
    buf[0] = 0x01
    buf[1] = 128
    buf[2] = 128
    buf[3] = 128
    buf[4] = 128
    buf[5] = 0x08
    snap = ds4.parse_ds4_report(bytes(buf), expected_conn_type="bluetooth")
    assert snap is not None
    assert snap.connection_type == "bluetooth"
    assert snap.battery_pct == 0
    assert snap.charging is False


def test_parse_bt_basic_0x01_preserves_bluetooth_and_no_bogus_battery():
    # Windows hidapi zero-pads basic BT 0x01 report to 547 bytes; byte 30 is 0x00.
    buf = bytearray(547)
    buf[0] = 0x01
    buf[1] = 128
    buf[2] = 128
    buf[3] = 128
    buf[4] = 128
    buf[5] = 0x08
    snap = ds4.parse_ds4_report(bytes(buf), expected_conn_type="bluetooth")
    assert snap is not None
    assert snap.connection_type == "bluetooth"
    assert snap.battery_pct == 0
    assert snap.charging is False


def test_parse_gyro_accel_and_touchpad_usb_and_bt():
    # Build BT 0x11 report with known gyro, accel, and 2 active fingers.
    bt = bytearray(78)
    bt[0] = 0x11
    bt[1] = 0xC0
    bt[7] = 0x08
    off = 2
    struct.pack_into("<hhhhhh", bt, 13 + off, 120, -45, 300, 0, 8192, 0)
    # Finger 1: active=0, id=5, x=960 (0x3C0), y=471 (0x1D7)
    bt[35 + off] = 0x05
    bt[36 + off] = 0xC0
    bt[37 + off] = ((0x1D7 & 0x0F) << 4) | 0x03
    bt[38 + off] = 0x1D7 >> 4
    # Finger 2: inactive (bit 7 set)
    bt[39 + off] = 0x80
    snap = ds4.parse_ds4_report(bytes(bt), expected_conn_type="bluetooth")
    assert snap is not None
    assert snap.gyro == (120, -45, 300)
    assert snap.accel == (0, 8192, 0)
    assert math.isclose(snap.pitch_deg, 0.0, abs_tol=0.1)
    assert math.isclose(snap.roll_deg, 0.0, abs_tol=0.1)
    f1, f2 = snap.touches
    assert f1["active"] is True
    assert f1["id"] == 5
    assert f1["x"] == 960
    assert f1["y"] == 471
    assert f2["active"] is False

    # Build USB 0x01 report with 1 active finger at (100, 200).
    usb = bytearray(64)
    usb[0] = 0x01
    usb[5] = 0x08
    struct.pack_into("<hhhhhh", usb, 13, -10, 20, -30, 0, 8192, 8192)
    usb[35] = 0x01
    usb[36] = 100
    usb[37] = ((200 & 0x0F) << 4) | 0x00
    usb[38] = 200 >> 4
    usb[39] = 0x80
    snap_u = ds4.parse_ds4_report(bytes(usb))
    assert snap_u is not None
    assert snap_u.gyro == (-10, 20, -30)
    assert math.isclose(snap_u.pitch_deg, 45.0, abs_tol=0.5)
    assert snap_u.touches[0]["active"] is True
    assert snap_u.touches[0]["x"] == 100
    assert snap_u.touches[0]["y"] == 200


def test_touchpad_mouse_controller_gestures_and_reset():
    class FakeMouse:
        def __init__(self):
            self.events = []

        def move(self, dx, dy):
            self.events.append(("move", dx, dy))

        def left_down(self):
            self.events.append(("left_down",))

        def left_up(self):
            self.events.append(("left_up",))

        def left_click(self):
            self.events.append(("left_click",))

        def right_down(self):
            self.events.append(("right_down",))

        def right_up(self):
            self.events.append(("right_up",))

        def right_click(self):
            self.events.append(("right_click",))

        def scroll(self, delta):
            self.events.append(("scroll", delta))

    mouse = FakeMouse()
    ctrl = ds4._TouchpadMouseController(mouse)
    cfg_on = ds4.DS4Config(touchpad_mouse_enabled=True, touchpad_sensitivity=1.0, touchpad_tap_click=True, touchpad_scroll_enabled=True)

    inactive = {"active": False, "id": 0, "x": 0, "y": 0, "nx": 0.0, "ny": 0.0}
    def snap(f1, f2=None, clicked=False):
        b = ds4._empty_buttons()
        b["touchpad"] = clicked
        return ds4.DS4StateSnapshot(connected=True, buttons=b, touches=(f1, f2 or inactive))

    # 1-finger move
    ctrl.update(snap({"active": True, "id": 1, "x": 100, "y": 100, "nx": 0.05, "ny": 0.1}), cfg_on, now=1.0)
    ctrl.update(snap({"active": True, "id": 1, "x": 140, "y": 120, "nx": 0.07, "ny": 0.12}), cfg_on, now=1.05)
    assert any(e[0] == "move" and e[1] > 0 and e[2] > 0 for e in mouse.events)

    # 1-finger tap -> left click
    mouse.events.clear()
    ctrl.update(snap(inactive), cfg_on, now=1.1)
    ctrl.update(snap({"active": True, "id": 2, "x": 300, "y": 300, "nx": 0.15, "ny": 0.3}), cfg_on, now=2.0)
    ctrl.update(snap(inactive), cfg_on, now=2.08)
    assert ("left_click",) in mouse.events

    # 2-finger tap -> right click
    mouse.events.clear()
    f1 = {"active": True, "id": 3, "x": 300, "y": 300, "nx": 0.15, "ny": 0.3}
    f2 = {"active": True, "id": 4, "x": 400, "y": 300, "nx": 0.2, "ny": 0.3}
    ctrl.update(snap(f1, f2), cfg_on, now=3.0)
    ctrl.update(snap(inactive), cfg_on, now=3.1)
    assert ("right_click",) in mouse.events

    # 2-finger vertical scroll (swipe up: y 300 -> 250 scrolls page down, negative wheel delta)
    mouse.events.clear()
    ctrl.update(snap({"active": True, "id": 5, "x": 300, "y": 300, "nx": 0.15, "ny": 0.3}, {"active": True, "id": 6, "x": 400, "y": 300, "nx": 0.2, "ny": 0.3}), cfg_on, now=4.0)
    ctrl.update(snap({"active": True, "id": 5, "x": 300, "y": 250, "nx": 0.15, "ny": 0.26}, {"active": True, "id": 6, "x": 400, "y": 250, "nx": 0.2, "ny": 0.26}), cfg_on, now=4.05)
    assert any(e[0] == "scroll" and e[1] < 0 for e in mouse.events)

    # Physical click held + reset releases button cleanly
    mouse.events.clear()
    ctrl.update(snap({"active": True, "id": 7, "x": 200, "y": 200, "nx": 0.1, "ny": 0.2}, clicked=True), cfg_on, now=5.0)
    assert ("left_down",) in mouse.events
    ctrl.reset()
    assert ("left_up",) in mouse.events


def test_gyro_controller_modes_activation_and_zero_bias():
    class FakeMouse:
        def __init__(self):
            self.moves = []

        def move(self, dx, dy):
            self.moves.append((dx, dy))

    mouse = FakeMouse()
    gctrl = ds4._GyroController(mouse)

    # OFF -> no output
    s = ds4.DS4StateSnapshot(connected=True, gyro=(0, -2000, 0), lt=1.0)
    assert gctrl.update(s, ds4.DS4Config(gyro_enabled=False, gyro_mode="mouse")) == (0.0, 0.0)
    assert mouse.moves == []

    # L2 gating blocks output when L2 not pressed
    c_l2 = ds4.DS4Config(gyro_enabled=True, gyro_mode="mouse", gyro_activation="l2", gyro_sensitivity=1.0)
    s_no_l2 = ds4.DS4StateSnapshot(connected=True, gyro=(0, -2000, 0), lt=0.0)
    gctrl.update(s_no_l2, c_l2)
    assert mouse.moves == []

    # L2 pressed moves mouse
    gctrl.update(s, c_l2)
    assert any(dx > 0 for dx, _ in mouse.moves)

    # Right stick mode returns offset
    c_rs = ds4.DS4Config(gyro_enabled=True, gyro_mode="right_stick", gyro_activation="always", gyro_sensitivity=1.0)
    sx, sy = gctrl.update(ds4.DS4StateSnapshot(connected=True, gyro=(1000, -1000, 0)), c_rs)
    assert sx > 0 and sy > 0

    # Zero-bias calibration cancels resting drift
    gctrl.calibrate_zero((1000, -1000, 0))
    assert gctrl.update(ds4.DS4StateSnapshot(connected=True, gyro=(1000, -1000, 0)), c_rs) == (0.0, 0.0)


def test_compute_gyro_calibration_stationary_and_motion_rejection():
    import pytest

    # Stationary readings with slight noise and tilt offset
    samples = [(10 + (i % 5) - 2, -20 + (i % 3) - 1, 5, 2.5, -1.5) for i in range(40)]
    cal = ds4.compute_gyro_calibration(samples)
    assert math.isclose(cal["bias"][0], 10.0, abs_tol=0.5)
    assert math.isclose(cal["bias"][1], -20.0, abs_tol=0.5)
    assert math.isclose(cal["bias"][2], 5.0, abs_tol=0.5)
    assert 15 <= cal["deadband"] <= 150
    assert math.isclose(cal["pitch_offset"], 2.5, abs_tol=0.1)
    assert math.isclose(cal["roll_offset"], -1.5, abs_tol=0.1)
    assert cal["samples"] == 40

    # Reject too few samples
    with pytest.raises(ValueError):
        ds4.compute_gyro_calibration(samples[:5])

    # Reject controller moved during calibration
    moving = list(samples)
    moving[10] = (1500, -20, 5, 2.5, -1.5)
    with pytest.raises(ValueError):
        ds4.compute_gyro_calibration(moving)


def test_build_output_reports_usb_and_bt_crc32():
    usb_pkt = ds4.build_ds4_output_report(
        "usb", r=0, g=120, b=240, brightness=50, rumble_left_pct=100, rumble_right_pct=50
    )
    assert len(usb_pkt) == 32
    assert usb_pkt[0] == 0x05
    assert usb_pkt[4] == round(50 * 255 / 100.0)
    assert usb_pkt[5] == 255
    assert (usb_pkt[6], usb_pkt[7], usb_pkt[8]) == (0, 60, 120)

    bt_pkt = ds4.build_ds4_output_report(
        "bluetooth", r=200, g=100, b=50, brightness=100, rumble_left_pct=25, rumble_right_pct=75
    )
    assert len(bt_pkt) == 78
    assert bt_pkt[0] == 0x11
    assert bt_pkt[6] == round(75 * 255 / 100.0)
    assert bt_pkt[7] == round(25 * 255 / 100.0)
    assert (bt_pkt[8], bt_pkt[9], bt_pkt[10]) == (200, 100, 50)
    expected_crc = zlib.crc32(b"\xA2" + bt_pkt[:74]) & 0xFFFFFFFF
    (actual_crc,) = struct.unpack_from("<I", bt_pkt, 74)
    assert actual_crc == expected_crc


def test_stick_response_deadzone_curves_and_invert():
    # Inside deadzone -> 0
    assert ds4.apply_stick_response(0.03, 0.03, inner_deadzone=0.1) == (0.0, 0.0)

    # Linear vs dynamic vs precise at mid-deflection
    lin_x, lin_y = ds4.apply_stick_response(0.5, 0.0, inner_deadzone=0.0, outer_deadzone=1.0, curve="linear")
    dyn_x, _ = ds4.apply_stick_response(0.5, 0.0, inner_deadzone=0.0, outer_deadzone=1.0, curve="dynamic")
    pre_x, _ = ds4.apply_stick_response(0.5, 0.0, inner_deadzone=0.0, outer_deadzone=1.0, curve="precise")
    assert math.isclose(lin_x, 0.5, abs_tol=1e-4)
    assert math.isclose(lin_y, 0.0, abs_tol=1e-4)
    assert dyn_x > lin_x > pre_x

    # Invert axes
    ix, iy = ds4.apply_stick_response(0.8, -0.6, inner_deadzone=0.0, outer_deadzone=1.0, invert_x=True, invert_y=True)
    assert math.isclose(ix, -0.8, abs_tol=1e-4)
    assert math.isclose(iy, 0.6, abs_tol=1e-4)


def test_ds4_config_persistence_and_sanitization(tmp_path):
    cfg_path = tmp_path / "ds4_config.json"
    c = ds4.DS4Config(
        left_inner_deadzone=0.9,  # clamped to 0.5
        left_outer_deadzone=0.2,  # clamped >= inner + 0.05
        stick_curve="invalid",    # fallback to linear
        lightbar_hex="00ff88",    # normalized to #00FF88
        lightbar_brightness=150,  # clamped to 100
        rumble_left_pct=-10,      # clamped to 0
    )
    c.save(cfg_path)
    loaded = ds4.DS4Config.load(cfg_path)
    assert loaded.left_inner_deadzone == 0.5
    assert loaded.left_outer_deadzone >= 0.55
    assert loaded.stick_curve == "linear"
    assert loaded.lightbar_hex == "#00FF88"
    assert loaded.lightbar_brightness == 100
    assert loaded.rumble_left_pct == 0


def test_web_bridge_ds4_endpoints_offline(tmp_path, monkeypatch):
    settings_path = tmp_path / "settings.json"
    ds4_cfg_path = tmp_path / "ds4_config.json"
    monkeypatch.setattr(cfg, "SETTINGS_FILE", settings_path)
    monkeypatch.setattr(ds4, "DS4_CONFIG_FILE", ds4_cfg_path)

    api = KeyLinkerApi(start_monitor=False)
    try:
        # Mode starts empty before user chooses in startup gate.
        assert api.get_controller_mode() == {"ok": True, "mode": ""}

        # Invalid mode rejected.
        assert api.select_controller_mode("invalid")["ok"] is False

        # Config endpoints.
        api._ds4._config_path = ds4_cfg_path
        got_cfg = api.get_ds4_config()
        assert got_cfg["ok"] is True
        assert got_cfg["config"]["stick_curve"] == "linear"

        upd = api.update_ds4_config({"stick_curve": "precise", "lightbar_hex": "#112233", "trigger_deadzone": 0.08})
        assert upd["ok"] is True
        assert upd["config"]["stick_curve"] == "precise"
        assert upd["config"]["lightbar_hex"] == "#112233"
        assert upd["config"]["trigger_deadzone"] == 0.08

        # Status & live state schema.
        status = api.get_ds4_status()
        for key in (
            "ok",
            "connected",
            "connection_type",
            "product_name",
            "battery_pct",
            "charging",
            "vigembus_available",
            "xinput_bridge_active",
            "error",
        ):
            assert key in status

        live = api.get_ds4_live_state()
        for key in (
            "ok",
            "connected",
            "connection_type",
            "battery_pct",
            "charging",
            "vigembus_available",
            "xinput_bridge_active",
            "lx",
            "ly",
            "rx",
            "ry",
            "lt",
            "rt",
            "buttons",
            "gyro",
            "accel",
            "pitch_deg",
            "roll_deg",
            "touchpad",
            "left_stats",
            "right_stats",
        ):
            assert key in live

        # Lightbar, rumble, bridge toggle, reset stats, gyro cal endpoints.
        assert api.set_ds4_lightbar("#FF0055", 80)["ok"] is True
        assert api.test_ds4_rumble(50, 50, 100)["ok"] is True
        assert api.toggle_ds4_xinput_bridge(False)["ok"] is True
        assert api.get_ds4_gyro_calibration_status()["ok"] is True
        assert api.reset_ds4_gyro_calibration()["ok"] is True
        assert api.reset_ds4_stats() == {"ok": True}

        # Select mode persists last_controller_type metadata.
        sel = api.select_controller_mode("keylinker")
        assert sel["ok"] is True
        assert sel["mode"] == "keylinker"
        assert api.get_controller_mode() == {"ok": True, "mode": "keylinker"}
        assert cfg.AppSettings.load(settings_path).last_controller_type == "keylinker"
    finally:
        api.shutdown()


def test_ds4_config_remaps_and_macros_sanitization(tmp_path):
    cfg_path = tmp_path / "ds4_config.json"
    c = ds4.DS4Config(
        button_remaps={
            "cross": "B",        # non-default, kept
            "circle": "B",       # equals default, omitted
            "bogus": "A",        # invalid key, dropped
            "square": "INVALID", # invalid value, dropped
            "touchpad": "GUIDE", # non-default, kept
        },
        macros=[
            {"slot": 2, "enabled": True, "trigger": "touchpad", "sequence": "A:50, WAIT:30", "loop_ms": 200},
            {"slot": 1, "enabled": False, "trigger": "invalid_btn", "sequence": "B:40", "loop_ms": -10},
            {"slot": 9, "enabled": True, "trigger": "cross", "sequence": "X:40", "loop_ms": 0},  # out of range
            {"slot": 2, "enabled": False, "trigger": "l1", "sequence": "Y:40", "loop_ms": 0},    # duplicate slot
        ],
    )
    c.save(cfg_path)
    loaded = ds4.DS4Config.load(cfg_path)
    assert loaded.button_remaps == {"cross": "B", "touchpad": "GUIDE"}
    assert len(loaded.macros) == 2
    assert loaded.macros[0]["slot"] == 1
    assert loaded.macros[0]["trigger"] == "touchpad"
    assert loaded.macros[0]["loop_ms"] == 0
    assert loaded.macros[1]["slot"] == 2
    assert loaded.macros[1]["enabled"] is True
    assert loaded.macros[1]["loop_ms"] == 200


def test_parse_ds4_macro_sequence_and_errors():
    import pytest

    assert ds4.parse_ds4_macro_sequence("") == []
    steps = ds4.parse_ds4_macro_sequence("A:50, WAIT:30, B+X:80, UP:40, RT:100")
    assert len(steps) == 5
    assert steps[0] == (frozenset({"A"}), 0.05)
    assert steps[1] == (frozenset(), 0.03)
    assert steps[2] == (frozenset({"B", "X"}), 0.08)
    assert steps[3] == (frozenset({"DPAD_UP"}), 0.04)
    assert steps[4] == (frozenset({"RT"}), 0.1)

    with pytest.raises(ValueError):
        ds4.parse_ds4_macro_sequence("BOGUS:50")
    with pytest.raises(ValueError):
        ds4.parse_ds4_macro_sequence("A:notanumber")


def test_macro_runner_single_shot_loop_and_reset():
    runner = ds4._MacroRunner()
    config = ds4.DS4Config(
        macros=[
            {"slot": 1, "enabled": True, "trigger": "touchpad", "sequence": "A:50, WAIT:30, RT:50", "loop_ms": 0}
        ]
    )

    def mk_snap(pressed: bool):
        b = ds4._empty_buttons()
        b["touchpad"] = pressed
        return ds4.DS4StateSnapshot(connected=True, buttons=b)

    # Idle before rising edge
    assert runner.step(mk_snap(False), config, now=1.0) == (set(), 0.0, 0.0)
    # Rising edge starts step 0 (A for 50ms)
    assert runner.step(mk_snap(True), config, now=1.01) == ({"A"}, 0.0, 0.0)
    # Step 1 (WAIT for 30ms)
    assert runner.step(mk_snap(True), config, now=1.07) == (set(), 0.0, 0.0)
    # Step 2 (RT for 50ms)
    assert runner.step(mk_snap(True), config, now=1.11) == (set(), 0.0, 1.0)
    # Finished (loop_ms == 0)
    assert runner.step(mk_snap(True), config, now=1.20) == (set(), 0.0, 0.0)

    # Loop while held
    loop_cfg = ds4.DS4Config(
        macros=[
            {"slot": 1, "enabled": True, "trigger": "touchpad", "sequence": "B:50", "loop_ms": 100}
        ]
    )
    runner.reset()
    assert runner.step(mk_snap(False), loop_cfg, now=2.0) == (set(), 0.0, 0.0)
    assert runner.step(mk_snap(True), loop_cfg, now=2.01) == ({"B"}, 0.0, 0.0)
    # In loop pause
    assert runner.step(mk_snap(True), loop_cfg, now=2.07) == (set(), 0.0, 0.0)
    # Restarts after pause while still held
    assert runner.step(mk_snap(True), loop_cfg, now=2.18) == ({"B"}, 0.0, 0.0)
    # Stops after release once step ends
    assert runner.step(mk_snap(False), loop_cfg, now=2.24) == (set(), 0.0, 0.0)
    runner.reset()
    assert runner.step(mk_snap(False), loop_cfg, now=3.0) == (set(), 0.0, 0.0)


def test_virtual_x360_bridge_remap_none_and_macro(monkeypatch):
    class FakeBtn:
        XUSB_GAMEPAD_A = "A"
        XUSB_GAMEPAD_B = "B"
        XUSB_GAMEPAD_X = "X"
        XUSB_GAMEPAD_Y = "Y"
        XUSB_GAMEPAD_LEFT_SHOULDER = "LB"
        XUSB_GAMEPAD_RIGHT_SHOULDER = "RB"
        XUSB_GAMEPAD_BACK = "BACK"
        XUSB_GAMEPAD_START = "START"
        XUSB_GAMEPAD_LEFT_THUMB = "L3"
        XUSB_GAMEPAD_RIGHT_THUMB = "R3"
        XUSB_GAMEPAD_GUIDE = "GUIDE"
        XUSB_GAMEPAD_DPAD_UP = "DPAD_UP"
        XUSB_GAMEPAD_DPAD_DOWN = "DPAD_DOWN"
        XUSB_GAMEPAD_DPAD_LEFT = "DPAD_LEFT"
        XUSB_GAMEPAD_DPAD_RIGHT = "DPAD_RIGHT"

    class FakePad:
        def __init__(self):
            self.pressed = set()
            self.lt = 0.0
            self.rt = 0.0

        def reset(self):
            self.pressed.clear()

        def press_button(self, button):
            self.pressed.add(button)

        def left_trigger_float(self, value_float):
            self.lt = value_float

        def right_trigger_float(self, value_float):
            self.rt = value_float

        def left_joystick_float(self, x_value_float, y_value_float):
            pass

        def right_joystick_float(self, x_value_float, y_value_float):
            pass

        def update(self):
            pass

    class FakeVG:
        XUSB_BUTTON = FakeBtn

    monkeypatch.setattr(ds4, "_vg_mod", FakeVG)
    bridge = ds4._VirtualX360Bridge()
    pad = FakePad()
    bridge._pad = pad

    buttons = ds4._empty_buttons()
    buttons["cross"] = True
    buttons["circle"] = True
    snap = ds4.DS4StateSnapshot(connected=True, buttons=buttons, lt=0.1, rt=0.0)
    config = ds4.DS4Config(button_remaps={"cross": "B", "circle": "NONE"}, trigger_deadzone=0.0)
    bridge.update(snap, config, macro_buttons={"Y"}, macro_lt=0.0, macro_rt=1.0)
    assert pad.pressed == {"B", "Y"}
    assert math.isclose(pad.lt, 0.1, abs_tol=1e-4)
    assert math.isclose(pad.rt, 1.0, abs_tol=1e-4)


def test_ds4_stick_and_trigger_calibration_helpers():
    circle_samples = [
        (math.cos(i * math.pi / 36.0), math.sin(i * math.pi / 36.0))
        for i in range(72)
    ]
    rest = [(0.01, -0.01), (-0.01, 0.01), (0.0, 0.0)] * 5
    stick_res = ds4.compute_ds4_stick_calibration(rest, circle_samples, rest, circle_samples)
    for side in ("left", "right"):
        assert 0.02 <= stick_res[side]["inner_deadzone"] <= 0.35
        assert 0.70 <= stick_res[side]["outer_deadzone"] <= 1.0
        assert stick_res[side]["sectors_covered"] == 36

    trig_res = ds4.compute_ds4_trigger_calibration(
        [0.0, 0.01, 0.0], [0.2, 0.8, 1.0], [0.0, 0.0, 0.02], [0.3, 0.9, 1.0]
    )
    assert 0.01 <= trig_res["trigger_deadzone"] <= 0.35
    assert trig_res["lt"]["max_pull"] == 1.0
    assert trig_res["rt"]["max_pull"] == 1.0


def test_ds4_profiles_crud_and_path_traversal(tmp_path, monkeypatch):
    import pytest
    from pathlib import Path

    prof_dir = tmp_path / "ds4_profiles"
    saved = ds4.save_ds4_profile(
        "FPS Gyro",
        ds4.DS4Config(stick_curve="precise", lightbar_hex="#FF5500"),
        description="Aim preset",
        directory=prof_dir,
    )
    assert Path(saved["path"]).exists()
    listed = ds4.list_ds4_profiles(directory=prof_dir)
    assert len(listed) == 1
    assert listed[0]["profile_name"] == "FPS Gyro"
    assert listed[0]["config"]["stick_curve"] == "precise"

    exported = tmp_path / "exported_ds4.json"
    ds4.export_ds4_profile_to_path(saved, exported)
    assert exported.exists()
    reloaded = ds4.load_ds4_profile(exported)
    assert reloaded["config"]["lightbar_hex"] == "#FF5500"

    monkeypatch.setattr(ds4, "DS4_PROFILES_DIR", prof_dir)
    outside = tmp_path / "evil.json"
    outside.write_text("{}", encoding="utf-8")
    with pytest.raises(ValueError):
        KeyLinkerApi._resolve_ds4_profile_path(str(outside))


def test_web_bridge_ds4_parity_endpoints_offline(tmp_path, monkeypatch):
    settings_path = tmp_path / "settings.json"
    ds4_cfg_path = tmp_path / "ds4_config.json"
    prof_dir = tmp_path / "ds4_profiles"
    monkeypatch.setattr(cfg, "SETTINGS_FILE", settings_path)
    monkeypatch.setattr(ds4, "DS4_CONFIG_FILE", ds4_cfg_path)
    monkeypatch.setattr(ds4, "DS4_PROFILES_DIR", prof_dir)
    import app.web_bridge as wb
    monkeypatch.setattr(wb, "DS4_PROFILES_DIR", prof_dir)

    api = KeyLinkerApi(start_monitor=False)
    try:
        api._ds4._config_path = ds4_cfg_path

        # Validate macro
        assert api.validate_ds4_macro("A:50, WAIT:30, B+X:80")["ok"] is True
        assert api.validate_ds4_macro("NOPE:50")["ok"] is False

        # Continuous rumble
        assert api.set_ds4_rumble_continuous(True, 60, 40)["ok"] is True
        assert api.set_ds4_rumble_continuous(False, 0, 0)["ok"] is True

        # Calibration endpoints
        circle = [[math.cos(i * math.pi / 36.0), math.sin(i * math.pi / 36.0)] for i in range(72)]
        rest = [[0.0, 0.01]] * 10
        sc = api.compute_and_apply_ds4_stick_cal(rest, circle, rest, circle, apply_to_config=True)
        assert sc["ok"] is True and sc["applied"] is True
        tc = api.compute_and_apply_ds4_trigger_cal([0.0, 0.01], [0.9, 1.0], [0.0, 0.01], [0.85, 1.0], apply_to_config=True)
        assert tc["ok"] is True and tc["applied"] is True

        # Profile endpoints
        assert api.update_ds4_config({"stick_curve": "dynamic", "button_remaps": {"cross": "B"}})["ok"] is True
        sv = api.save_ds4_profile("TestDS4", "desc")
        assert sv["ok"] is True
        p_path = sv["profile"]["path"]
        assert len(api.list_ds4_profiles()["profiles"]) == 1

        # Reset defaults
        rs = api.reset_ds4_config_defaults()
        assert rs["ok"] is True
        assert rs["config"]["stick_curve"] == "linear"
        assert rs["config"]["button_remaps"] == {}

        # Apply saved profile restores values
        ap = api.apply_ds4_profile(p_path)
        assert ap["ok"] is True
        assert ap["config"]["stick_curve"] == "dynamic"
        assert ap["config"]["button_remaps"] == {"cross": "B"}

        # Delete saved profile
        dl = api.delete_ds4_profile(p_path)
        assert dl["ok"] is True
        assert len(api.list_ds4_profiles()["profiles"]) == 0
    finally:
        api.shutdown()


def test_detect_connected_controllers_recommendations(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "SETTINGS_FILE", tmp_path / "settings.json")
    monkeypatch.setattr(ds4, "DS4_CONFIG_FILE", tmp_path / "ds4_config.json")

    api = KeyLinkerApi(start_monitor=False)
    try:
        # Case 1: none connected
        monkeypatch.setattr(api._monitor, "connected_slots", lambda: [])
        monkeypatch.setattr(api._ds4, "list_devices", lambda force=False: [])
        monkeypatch.setattr(ds4.DS4Service, "xinput_bridge_active", property(lambda self: False))
        res = api.detect_connected_controllers()
        assert res["recommended"] == "none"
        assert res["physical_xinput_count"] == 0
        assert res["ds4_count"] == 0

        # Case 2: DS4 only (even if virtual X360 bridge is active occupying 1 XInput slot)
        fake_ds4 = [{"index": 0, "id": "dev-1", "product_name": "DS4", "connection_type": "bluetooth", "serial": "", "selected": True}]
        monkeypatch.setattr(api._monitor, "connected_slots", lambda: [0])
        monkeypatch.setattr(api._ds4, "list_devices", lambda force=False: fake_ds4)
        monkeypatch.setattr(ds4.DS4Service, "xinput_bridge_active", property(lambda self: True))
        res = api.detect_connected_controllers()
        assert res["recommended"] == "ds4"
        assert res["physical_xinput_count"] == 0
        assert res["virtual_x360_active"] is True

        # Case 3: KeyLinker / XInput only
        monkeypatch.setattr(api._monitor, "connected_slots", lambda: [0])
        monkeypatch.setattr(api._ds4, "list_devices", lambda force=False: [])
        monkeypatch.setattr(ds4.DS4Service, "xinput_bridge_active", property(lambda self: False))
        res = api.detect_connected_controllers()
        assert res["recommended"] == "keylinker"
        assert res["physical_xinput_count"] == 1

        # Case 4: Both XInput + DS4 connected
        monkeypatch.setattr(api._monitor, "connected_slots", lambda: [0, 1])
        monkeypatch.setattr(api._ds4, "list_devices", lambda force=False: fake_ds4)
        monkeypatch.setattr(ds4.DS4Service, "xinput_bridge_active", property(lambda self: True))
        res = api.detect_connected_controllers()
        assert res["recommended"] == "both"
        assert res["physical_xinput_count"] == 1
        assert res["ds4_count"] == 1
    finally:
        api.shutdown()


def test_multi_ds4_list_and_select_device(tmp_path, monkeypatch):
    class FakeHid:
        @staticmethod
        def enumerate(vid):
            return [
                {"product_id": 0x05C4, "path": b"\\\\?\\bth_ds4_1", "bus_type": 2, "interface_number": -1, "product_string": "DS4 BT", "serial_number": "AA"},
                {"product_id": 0x09CC, "path": b"\\\\?\\usb_ds4_2", "bus_type": 1, "interface_number": 3, "product_string": "DS4 USB", "serial_number": "BB"},
            ]

    monkeypatch.setattr(ds4, "_hid_mod", FakeHid)
    svc = ds4.DS4Service(config_path=tmp_path / "ds4_config.json")
    devs = svc.list_devices(force=True)
    assert len(devs) == 2
    # USB must sort before Bluetooth and all IDs must be str (JSON-safe, no bytes)
    assert devs[0]["connection_type"] == "usb"
    assert devs[1]["connection_type"] == "bluetooth"
    assert all(isinstance(d["id"], str) for d in devs)
    assert "path" not in devs[0]

    sel = svc.select_device(devs[1]["id"])
    assert sel == {"ok": True, "selected_device_id": devs[1]["id"]}
    devs_after = svc.list_devices(force=False)
    assert devs_after[0]["selected"] is False
    assert devs_after[1]["selected"] is True

    # VirtualX360Bridge.neutral() resets pad safely
    called = []
    class FakePad:
        def reset(self): called.append("reset")
        def update(self): called.append("update")
    svc._bridge._pad = FakePad()
    svc._bridge.neutral()
    assert called == ["reset", "update"]


def test_lightbar_resync_after_bt_sleep_wake_and_basic_transition(tmp_path, monkeypatch):
    cfg_path = tmp_path / "ds4_config.json"
    ds4.DS4Config(lightbar_hex="#8B5CF6", lightbar_brightness=45).save(cfg_path)
    svc = ds4.DS4Service(config_path=cfg_path)

    sent_calls = []
    should_succeed = {"ok": True}

    def fake_send(r, g, b, brightness, rl, rr):
        sent_calls.append((r, g, b, brightness, rl, rr))
        return should_succeed["ok"]

    monkeypatch.setattr(svc, "_send_output_report", fake_send)

    # 1. Continuous full packets with _needs_lightbar_sync=False do not re-send.
    assert svc._maybe_resync_lightbar(10.0, is_bt_basic=False) is False
    assert svc._maybe_resync_lightbar(10.01, is_bt_basic=False) is False
    assert sent_calls == []

    # 2. Sleep/idle gap on full report re-sends saved color and clears flag.
    assert svc._maybe_resync_lightbar(15.0, is_bt_basic=False) is True
    assert sent_calls == [(0x8B, 0x5C, 0xF6, 45, 0, 0)]
    assert svc._needs_lightbar_sync is False

    # 3. Wake arriving as BT basic 0x01 defers send until full 0x11 arrives.
    sent_calls.clear()
    assert svc._maybe_resync_lightbar(20.0, is_bt_basic=True) is False
    assert svc._needs_lightbar_sync is True
    assert sent_calls == []
    assert svc._maybe_resync_lightbar(20.05, is_bt_basic=False) is True
    assert sent_calls == [(0x8B, 0x5C, 0xF6, 45, 0, 0)]
    assert svc._needs_lightbar_sync is False

    # 4. Failed send keeps flag set and respects cooldown before retrying.
    sent_calls.clear()
    should_succeed["ok"] = False
    assert svc._maybe_resync_lightbar(25.0, is_bt_basic=False) is False
    assert len(sent_calls) == 1
    assert svc._needs_lightbar_sync is True
    # Within cooldown -> skipped
    assert svc._maybe_resync_lightbar(25.3, is_bt_basic=False) is False
    assert len(sent_calls) == 1
    # After cooldown -> retries and clears flag on success
    should_succeed["ok"] = True
    assert svc._maybe_resync_lightbar(26.1, is_bt_basic=False) is True
    assert len(sent_calls) == 2
    assert svc._needs_lightbar_sync is False


def test_rumble_passthrough_notification_scaling_and_manual_override(tmp_path, monkeypatch):
    cfg_path = tmp_path / "ds4_config.json"
    ds4.DS4Config(
        rumble_passthrough_enabled=True,
        rumble_left_pct=50,
        rumble_right_pct=100,
    ).save(cfg_path)
    svc = ds4.DS4Service(config_path=cfg_path)

    sent = []
    monkeypatch.setattr(svc, "_send_rumble_immediate", lambda l, r: sent.append((l, r)) or True)
    svc._running = True

    # Game rumble callback scales by configured motor percentages
    svc._on_game_rumble(100, 80)
    assert sent == [(50, 80)]

    # Duplicate consecutive values are deduplicated
    svc._on_game_rumble(100, 80)
    assert sent == [(50, 80)]

    # Stop (0, 0) bypasses rate limiting
    svc._on_game_rumble(0, 0)
    assert sent == [(50, 80), (0, 0)]

    # Manual rumble hold blocks game rumble passthrough
    svc._manual_rumble_active = True
    svc._on_game_rumble(100, 100)
    assert sent == [(50, 80), (0, 0)]
    svc._manual_rumble_active = False

    # Disabled toggle blocks game rumble passthrough
    svc.update_config({"rumble_passthrough_enabled": False})
    svc._on_game_rumble(100, 100)
    assert sent == [(50, 80), (0, 0)]

    # Verify _VirtualX360Bridge registers notification callback and converts 0..255 -> 0..100%
    received = []
    class FakePad:
        def __init__(self):
            self.cb = None
        def register_notification(self, callback_function):
            self.cb = callback_function
        def reset(self): pass
        def update(self): pass

    fake_pad = FakePad()
    class FakeVG:
        @staticmethod
        def VX360Gamepad():
            return fake_pad

    monkeypatch.setattr(ds4, "_vg_mod", FakeVG)
    bridge = ds4._VirtualX360Bridge(on_rumble=lambda l, r: received.append((l, r)))
    assert bridge.start() is True
    assert fake_pad.cb is not None
    fake_pad.cb(None, None, 255, 128, 0, None)
    assert received == [(100, 50)]
    bridge.stop()


def test_dynamic_lightbar_battery_reactive_and_flash_bytes():
    static_cfg = ds4.DS4Config(
        lightbar_mode="static",
        lightbar_hex="#0070D1",
        lightbar_brightness=80,
        lightbar_low_battery_flash=True,
    )
    assert ds4.compute_effective_lightbar(static_cfg, 80, False) == (0, 112, 209, 80, 0, 0)
    assert ds4.compute_effective_lightbar(static_cfg, 10, False) == (0, 112, 209, 80, 50, 50)
    assert ds4.compute_effective_lightbar(static_cfg, 10, True) == (0, 112, 209, 80, 0, 0)

    batt_cfg = ds4.DS4Config(
        lightbar_mode="battery",
        lightbar_brightness=100,
        lightbar_low_battery_flash=True,
    )
    assert ds4.compute_effective_lightbar(batt_cfg, 100, True)[:3] == (0x22, 0xC5, 0x5E)
    assert ds4.compute_effective_lightbar(batt_cfg, 50, True)[:3] == (0xF5, 0x9E, 0x0B)
    assert ds4.compute_effective_lightbar(batt_cfg, 70, False)[:3] == (0x22, 0xC5, 0x5E)
    assert ds4.compute_effective_lightbar(batt_cfg, 35, False)[:3] == (0xF5, 0x9E, 0x0B)
    assert ds4.compute_effective_lightbar(batt_cfg, 12, False) == (0xEF, 0x44, 0x44, 100, 50, 50)

    usb_pkt = ds4.build_ds4_output_report("usb", 239, 68, 68, 100, 0, 0, flash_on=50, flash_off=50)
    assert usb_pkt[9] == 50 and usb_pkt[10] == 50
    bt_pkt = ds4.build_ds4_output_report("bluetooth", 239, 68, 68, 100, 0, 0, flash_on=50, flash_off=50)
    assert bt_pkt[11] == 50 and bt_pkt[12] == 50
    expected_crc = zlib.crc32(b"\xA2" + bt_pkt[:74]) & 0xFFFFFFFF
    (actual_crc,) = struct.unpack_from("<I", bt_pkt, 74)
    assert actual_crc == expected_crc


def test_shortcut_controller_edge_trigger_and_guide_suppression():
    sc = ds4._ShortcutController()

    def mk(*keys):
        b = ds4._empty_buttons()
        for k in keys:
            b[k] = True
        return ds4.DS4StateSnapshot(connected=True, buttons=b)

    assert sc.step(mk("ps"), True) == ([], False)
    assert sc.step(mk("ps", "touchpad"), True) == (["toggle_touchpad"], True)
    # Holding combo does not re-trigger
    assert sc.step(mk("ps", "touchpad"), True) == ([], True)
    # Releasing touchpad while still holding PS keeps GUIDE suppressed until PS is released
    assert sc.step(mk("ps"), True) == ([], True)
    # Releasing PS resets suppression
    assert sc.step(mk(), True) == ([], False)

    assert sc.step(mk("ps", "l1"), True) == (["prev_profile"], True)
    assert sc.step(mk("ps", "r1"), True) == (["next_profile"], True)
    assert sc.step(mk("ps", "options"), True) == (["toggle_gyro"], True)

    # Disabled shortcuts do not fire or suppress
    assert sc.step(mk("ps", "touchpad"), False) == ([], False)

    # Action-button-first order (<Button> + PS): Touchpad held first, then PS pressed
    assert sc.step(mk("touchpad"), True) == ([], False)
    assert sc.step(mk("touchpad", "ps"), True) == (["toggle_touchpad"], True)
    assert sc.step(mk("touchpad"), True) == ([], False)
    assert sc.step(mk(), True) == ([], False)


def test_hair_trigger_and_turbo_in_virtual_x360_bridge(monkeypatch):
    class FakeBtn:
        XUSB_GAMEPAD_A = "A"
        XUSB_GAMEPAD_B = "B"
        XUSB_GAMEPAD_X = "X"
        XUSB_GAMEPAD_Y = "Y"
        XUSB_GAMEPAD_LEFT_SHOULDER = "LB"
        XUSB_GAMEPAD_RIGHT_SHOULDER = "RB"
        XUSB_GAMEPAD_BACK = "BACK"
        XUSB_GAMEPAD_START = "START"
        XUSB_GAMEPAD_LEFT_THUMB = "L3"
        XUSB_GAMEPAD_RIGHT_THUMB = "R3"
        XUSB_GAMEPAD_GUIDE = "GUIDE"
        XUSB_GAMEPAD_DPAD_UP = "DPAD_UP"
        XUSB_GAMEPAD_DPAD_DOWN = "DPAD_DOWN"
        XUSB_GAMEPAD_DPAD_LEFT = "DPAD_LEFT"
        XUSB_GAMEPAD_DPAD_RIGHT = "DPAD_RIGHT"

    class FakePad:
        def __init__(self):
            self.pressed = set()
            self.lt = 0.0
            self.rt = 0.0
        def reset(self): self.pressed.clear()
        def press_button(self, button): self.pressed.add(button)
        def left_trigger_float(self, value_float): self.lt = value_float
        def right_trigger_float(self, value_float): self.rt = value_float
        def left_joystick_float(self, x_value_float, y_value_float): pass
        def right_joystick_float(self, x_value_float, y_value_float): pass
        def update(self): pass

    class FakeVG:
        XUSB_BUTTON = FakeBtn

    monkeypatch.setattr(ds4, "_vg_mod", FakeVG)
    bridge = ds4._VirtualX360Bridge()
    pad = FakePad()
    bridge._pad = pad

    b = ds4._empty_buttons()
    b["cross"] = True
    b["ps"] = True
    snap = ds4.DS4StateSnapshot(connected=True, buttons=b, lt=0.20, rt=0.10)
    cfg_ht = ds4.DS4Config(
        trigger_deadzone=0.0,
        hair_trigger_enabled=True,
        hair_trigger_threshold=0.15,
        turbo_enabled=True,
        turbo_buttons=["cross"],
        turbo_rate_hz=10,
    )
    # Half-cycle ON (t=0.00 -> int(0*20)%2 == 0) + suppress GUIDE
    bridge.update(snap, cfg_ht, suppress_guide=True, now=0.00)
    assert pad.lt == 1.0
    assert math.isclose(pad.rt, 0.10, abs_tol=1e-4)
    assert pad.pressed == {"A"}

    # Half-cycle OFF (t=0.05 -> int(0.05*20)%2 == 1)
    bridge.update(snap, cfg_ht, suppress_guide=True, now=0.05)
    assert pad.pressed == set()


def test_auto_profile_switching_and_config_sanitization(tmp_path, monkeypatch):
    cfg_path = tmp_path / "ds4_config.json"
    prof_dir = tmp_path / "ds4_profiles"
    monkeypatch.setattr(ds4, "DS4_PROFILES_DIR", prof_dir)

    ds4.save_ds4_profile("FPS", ds4.DS4Config(stick_curve="precise"), directory=prof_dir)
    ds4.save_ds4_profile("Default", ds4.DS4Config(stick_curve="linear"), directory=prof_dir)

    cfg_obj = ds4.DS4Config(
        auto_profile_enabled=True,
        auto_profile_rules=[
            {"exe": "C:\\Games\\valorant.exe", "profile": "FPS"},
            {"exe": "VALORANT.EXE", "profile": "DuplicateIgnored"},
            {"exe": "", "profile": "MissingExe"},
        ],
        auto_profile_default="Default",
        hair_trigger_threshold=0.95,
        turbo_rate_hz=99,
        turbo_buttons=["cross", "INVALID", "cross"],
        lightbar_mode="bogus",
    ).sanitized()
    assert len(cfg_obj.auto_profile_rules) == 1
    assert cfg_obj.auto_profile_rules[0] == {"exe": "valorant.exe", "profile": "FPS"}
    assert cfg_obj.hair_trigger_threshold == 0.80
    assert cfg_obj.turbo_rate_hz == 25
    assert cfg_obj.turbo_buttons == ["cross"]
    assert cfg_obj.lightbar_mode == "static"

    cfg_obj.save(cfg_path)
    svc = ds4.DS4Service(config_path=cfg_path)

    # Match game exe
    monkeypatch.setattr(ds4, "get_foreground_exe_name", lambda: "Valorant.exe")
    svc._check_auto_profile(10.0)
    assert svc.get_config().stick_curve == "precise"
    assert svc.get_config().auto_profile_enabled is True
    assert svc.get_status()["active_auto_profile"] == "FPS"
    assert svc.get_status()["foreground_exe"] == "Valorant.exe"

    # Leave game -> fallback to default profile
    monkeypatch.setattr(ds4, "get_foreground_exe_name", lambda: "explorer.exe")
    svc._check_auto_profile(12.0)
    assert svc.get_config().stick_curve == "linear"
    assert svc.get_status()["active_auto_profile"] == "Default"


def test_web_bridge_list_running_apps_and_shortcut_event(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "SETTINGS_FILE", tmp_path / "settings.json")
    monkeypatch.setattr(ds4, "DS4_CONFIG_FILE", tmp_path / "ds4_config.json")
    import app.web_bridge as wb
    monkeypatch.setattr(wb, "list_running_app_exes", lambda: ["notepad.exe", "valorant.exe"])

    api = KeyLinkerApi(start_monitor=False)
    try:
        res = api.list_running_apps()
        assert res == {"ok": True, "apps": ["notepad.exe", "valorant.exe"]}
        live = api.get_ds4_live_state()
        assert "last_shortcut_event" in live
        assert live["last_shortcut_event"]["seq"] == 0
    finally:
        api.shutdown()


def test_ds4_calibrated_live_output_and_raw_separation(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "SETTINGS_FILE", tmp_path / "settings.json")
    monkeypatch.setattr(ds4, "DS4_CONFIG_FILE", tmp_path / "ds4_config.json")
    api = KeyLinkerApi(start_monitor=False)
    try:
        api._ds4.update_config(
            {
                "left_inner_deadzone": 0.10,
                "right_inner_deadzone": 0.08,
                "trigger_deadzone": 0.10,
                "hair_trigger_enabled": True,
                "hair_trigger_threshold": 0.25,
            }
        )
        raw_snap = ds4.DS4StateSnapshot(
            connected=True,
            connection_type="bluetooth",
            lx=0.04,
            ly=-0.03,
            rx=0.5,
            ry=0.0,
            lt=0.05,
            rt=0.40,
        )
        api._ds4._latest = raw_snap

        # Helper directly suppresses jitter and applies hair trigger
        clx, cly, crx, cry, clt, crt = ds4.compute_calibrated_sticks_triggers(
            raw_snap, api._ds4.get_config()
        )
        assert (clx, cly) == (0.0, 0.0)
        assert crx > 0.0 and cry == 0.0
        assert clt == 0.0
        assert crt == 1.0

        # Live state returns calibrated values in lx..rt and raw sensor values in raw_lx..raw_rt
        live = api.get_ds4_live_state()
        assert live["lx"] == 0.0 and live["ly"] == 0.0
        assert live["raw_lx"] == 0.04 and live["raw_ly"] == -0.03
        assert live["lt"] == 0.0 and live["raw_lt"] == 0.05
        assert live["rt"] == 1.0 and live["raw_rt"] == 0.4
    finally:
        api.shutdown()


def test_effective_x360_state_and_live_bridge_fields(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "SETTINGS_FILE", tmp_path / "settings.json")
    monkeypatch.setattr(ds4, "DS4_CONFIG_FILE", tmp_path / "ds4_config.json")
    api = KeyLinkerApi(start_monitor=False)
    try:
        api._ds4.update_config(
            {
                "button_remaps": {"cross": "B", "circle": "A"},
                "turbo_enabled": True,
                "turbo_buttons": ["cross"],
                "turbo_rate_hz": 10,
                "trigger_deadzone": 0.0,
            }
        )
        b = ds4._empty_buttons()
        b["cross"] = True
        b["circle"] = True
        snap = ds4.DS4StateSnapshot(connected=True, connection_type="bluetooth", buttons=b, lt=0.5, rt=0.0)
        eff_on = ds4.compute_effective_x360_state(
            snap, api._ds4.get_config(), macro_buttons={"Y"}, macro_rt=1.0, now=0.00
        )
        assert eff_on["buttons"] == ["A", "B", "Y"]
        assert math.isclose(eff_on["lt"], 0.5, abs_tol=1e-4)
        assert math.isclose(eff_on["rt"], 1.0, abs_tol=1e-4)

        eff_off = ds4.compute_effective_x360_state(
            snap, api._ds4.get_config(), macro_buttons={"Y"}, macro_rt=1.0, now=0.05
        )
        # Turbo turns off remapped cross (B) during OFF half-cycle
        assert eff_off["buttons"] == ["A", "Y"]

        api._ds4._latest = snap
        api._ds4._latest_macro_buttons = {"X"}
        api._ds4._latest_macro_rt = 0.8
        api._ds4._latest_macro_slot = 2
        live = api.get_ds4_live_state()
        assert "X" in live["x360_buttons"]
        assert "A" in live["x360_buttons"]
        assert math.isclose(live["x360_lt"], 0.5, abs_tol=1e-4)
        assert math.isclose(live["x360_rt"], 0.8, abs_tol=1e-4)
        assert live["active_macro_slot"] == 2
    finally:
        api.shutdown()
