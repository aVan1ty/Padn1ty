"""Protocol tests: CRC table, scramble/unscramble round-trip, curves, shutdown, macros."""

from app.core import protocol as p


def test_crc_table_matches_app_table():
    assert p.CRC_TABLE == p.CRC_TABLE_FROM_APP


def test_packet_roundtrip_and_crc():
    raw = p.build(p.Op.READ_VID_PID_VERSION, b"", serial=1, nonce=0x43)
    pkt = p.parse(raw, scrambled=True)
    assert pkt.opcode == p.Op.READ_VID_PID_VERSION
    assert pkt.serial == 1
    assert pkt.crc_valid


def test_curve_roundtrip_and_validation():
    c = p.Curve(inner_deadzone=10, outer_raw=39, point1=(95, 78), point2=(180, 162), flags=0)
    c.validate()
    assert c.outer_deadzone == 61
    payload = p.build_curves([c, c])
    parsed = p.parse_curves(p.unwrap(payload), p.STICK_MAX_PROGRESS)
    assert parsed == [c, c]


def test_shutdown_encoding():
    assert p.encode_shutdown(None) == p.SHUTDOWN_NEVER
    raw5 = bytes(4) + p.encode_shutdown(5)
    assert p.parse_shutdown(raw5) == 5
    raw_never = bytes(4) + p.encode_shutdown(None)
    assert p.parse_shutdown(raw_never) is None


def test_macro_sequence_roundtrip():
    steps = p.parse_sequence("A:100/60, B+X:150/40")
    payload = p.build_macro_payload(steps, loop_interval_ms=0)
    prog = p.parse_macro_payload(payload)
    assert len(prog.steps) == 4
    assert "A:100/60" in prog.as_sequence()


def test_gamen_ziro_product_name():
    assert p.product_name("GW1135", "1017", "201d") == "Gamen Ziro (GW1135)"
