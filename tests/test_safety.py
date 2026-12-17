"""Hardware safety guardrail tests."""

import pytest

from app.core import protocol as p
from app.core import safety


def test_blocks_ota_service_uuid():
    with pytest.raises(safety.HardwareSafetyError):
        safety.assert_safe_service("2de516f0-50f5-45d5-a1b2-c3565de543ae")


def test_allows_config_service_uuid():
    safety.assert_safe_service(safety.CONFIG_SERVICE_UUID)


def test_blocks_bootloader_set_mode_packet():
    bad = p.build(p.Op.SET_MODE, safety.BOOTLOADER_PAYLOAD, serial=1)
    with pytest.raises(safety.HardwareSafetyError):
        safety.assert_safe_packet(bad)


def test_allows_normal_mode_and_calibrate_packet():
    normal = p.build(p.Op.NORMAL_MODE, p.NORMAL_MODE_PAYLOAD, serial=2)
    safety.assert_safe_packet(normal)
    cal = p.build_calibrate(serial=3)
    safety.assert_safe_packet(cal)


def test_write_ack_verification():
    ok_pkt = p.Packet(
        opcode=p.Op.RESPONSE,
        length=8,
        serial=1,
        nonce=0,
        payload=safety.EXPECTED_ACK_PAYLOAD,
        crc=0,
    )
    # Recompute valid CRC
    body = bytes([ok_pkt.opcode, ok_pkt.length, ok_pkt.serial, ok_pkt.nonce]) + ok_pkt.payload
    ok_pkt.crc = p.crc8(body)
    safety.assert_write_ack(ok_pkt, "test_write")

    with pytest.raises(RuntimeError):
        safety.assert_write_ack(None, "test_write")
