"""Hardware safety guardrails for KeyLinker BLE communication.

Enforces absolute blocks on firmware/OTA/bootloader paths and verifies write
acknowledgements before any operation is considered successful.
"""

from __future__ import annotations

from . import protocol as p

CONFIG_SERVICE_UUID = "d7f010e0-660d-46e9-96c3-19c4148bdab5"
CONFIG_WRITE_UUID = "d7f010e1-660d-46e9-96c3-19c4148bdab5"
CONFIG_NOTIFY_UUID = "d7f010e2-660d-46e9-96c3-19c4148bdab5"

# Never touch: firmware/OTA GATT service and bootloader SET_MODE payload.
OTA_SERVICE_UUID = "2de516f0-50f5-45d5-a1b2-c3565de543ae"
BOOTLOADER_PAYLOAD = bytes([0x05, 0xDF, 0xAB, 0x00, 0x02, 0x0E])
EXPECTED_ACK_PAYLOAD = bytes([0x02, 0xDF, 0xAA])


class HardwareSafetyError(RuntimeError):
    """Raised when a packet or GATT service violates hardware safety rules."""


def assert_safe_service(service_uuid: str) -> None:
    """Reject any attempt to interact with the OTA firmware service."""
    normalized = (service_uuid or "").strip().lower()
    if normalized == OTA_SERVICE_UUID or normalized.startswith("2de516f"):
        raise HardwareSafetyError(
            f"Blocked access to forbidden OTA service UUID: {service_uuid}"
        )


def assert_safe_packet(raw_scrambled: bytes) -> None:
    """Inspect an outgoing scrambled packet and block bootloader commands."""
    if not raw_scrambled or len(raw_scrambled) < p.FRAME_OVERHEAD:
        raise HardwareSafetyError("Packet is too short to be valid")
    pkt = p.parse(raw_scrambled, scrambled=True)
    if not pkt.crc_valid:
        raise HardwareSafetyError(f"Refusing to send packet with invalid CRC: {pkt}")
    if pkt.opcode == p.Op.SET_MODE and pkt.payload == BOOTLOADER_PAYLOAD:
        raise HardwareSafetyError(
            "Blocked forbidden bootloader SET_MODE (0x1D + 05 DF AB 00 02 0E) packet"
        )


def assert_write_ack(pkt: p.Packet | None, operation: str = "write") -> None:
    """Verify the controller returned a valid response packet for a write."""
    if pkt is None:
        raise RuntimeError(f"No acknowledgement received from controller for {operation}")
    if not pkt.crc_valid:
        raise RuntimeError(f"Invalid CRC in controller acknowledgement for {operation}")
    if pkt.opcode != p.Op.RESPONSE:
        raise RuntimeError(
            f"Unexpected opcode 0x{pkt.opcode:02X} in acknowledgement for {operation}"
        )
    if pkt.payload and pkt.payload != EXPECTED_ACK_PAYLOAD:
        raise RuntimeError(
            f"Unexpected acknowledgement payload {pkt.payload.hex(' ')} for {operation}"
        )
