"""Dedicated-thread BLE service for KeyLinker controllers using bleak.

Runs its own asyncio event loop on a background daemon thread so Windows WinRT
BLE never collides with Qt's main GUI thread. Every BLE operation opens an
on-demand session and unconditionally sends NORMAL_MODE (0x1E, 02 DF AB),
unsubscribes CCCD, and disconnects in a finally block.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field

from bleak import BleakClient, BleakScanner
from bleak.exc import BleakError

from . import profiles
from . import protocol as p
from . import safety

VENDOR_MAC_PREFIXES = ("98:B6:E9", "98:B6:EC", "98:B6:ED")
ADVERTISED_HINTS = ("xpert2", "gw1135", "keylinker")

SCAN_ROUND_S = 3.0
CONNECT_ATTEMPTS = 3
CONNECT_TIMEOUT_S = 10.0
QUERY_TIMEOUT_S = 4.0


@dataclass(frozen=True)
class FoundDevice:
    address: str
    name: str
    rssi: int | None = None
    is_known_prefix: bool = False


@dataclass
class ControllerSnapshot:
    address: str
    advertised_name: str
    device_name: str
    device_info: p.DeviceInfo
    capabilities: p.Capabilities
    sticks: list[p.Curve] = field(default_factory=list)
    triggers: list[p.Curve] = field(default_factory=list)
    motor_left_pct: int = 50
    motor_right_pct: int = 50
    shutdown_minutes: int | None = None
    motor_raw: bytes = b""
    changekey_sources: list[int] = field(default_factory=list)
    remappings: dict[int, int] = field(default_factory=dict)
    macro_layout: p.MaskLayout = field(default_factory=lambda: p.DEFAULT_LAYOUT)
    macro_limits: dict[str, int] = field(default_factory=dict)
    macros: dict[int, p.MacroProgram] = field(default_factory=dict)

    def to_profile(self, profile_name: str, description: str = "") -> profiles.ControllerProfile:
        macro_dict: dict[int, dict] | None = None
        if self.capabilities.macros:
            macro_dict = {
                slot: {
                    "sequence": prog.as_sequence(),
                    "loop_ms": prog.loop_interval_ms,
                }
                for slot, prog in self.macros.items()
            }
        return profiles.ControllerProfile(
            profile_name=profile_name,
            description=description,
            device={
                "ble_name": self.device_name or self.advertised_name,
                "ble_mac": self.address,
                "vid": self.device_info.vid,
                "pid": self.device_info.pid,
                "firmware": self.device_info.version,
            },
            sticks=list(self.sticks) if len(self.sticks) == 2 else None,
            triggers=list(self.triggers) if len(self.triggers) == 2 else None,
            motor_left_pct=self.motor_left_pct,
            motor_right_pct=self.motor_right_pct,
            shutdown_minutes=self.shutdown_minutes,
            has_motor=bool(self.capabilities.motors or self.motor_raw),
            remappings=dict(self.remappings) if self.capabilities.changekey else None,
            macros=macro_dict,
        )


def is_keylinker_device(name: str, address: str, service_uuids=()) -> bool:
    lname = (name or "").lower()
    uaddr = (address or "").upper()
    uuids = {str(u).lower() for u in (service_uuids or ())}
    return (
        uaddr.startswith(VENDOR_MAC_PREFIXES)
        or safety.CONFIG_SERVICE_UUID in uuids
        or any(hint in lname for hint in ADVERTISED_HINTS)
    )


class _BleSession:
    """Low-level async session for one on-demand BLE transaction."""

    def __init__(self, address: str, timeout: float = QUERY_TIMEOUT_S) -> None:
        self.address = address
        self.timeout = timeout
        self._client: BleakClient | None = None
        self._serial = p.SerialCounter()
        self._host_counter = 8
        self._save_counter = 0
        self._waiters: dict[int, asyncio.Future] = {}
        self._caps: p.Capabilities | None = None
        self._info: p.DeviceInfo | None = None

    def _next_host_counter(self) -> int:
        if self._host_counter == 0:
            self._host_counter = 8
        self._host_counter -= 1
        return self._host_counter

    def _next_save_counter(self) -> int:
        self._save_counter += 1
        return self._save_counter

    def _on_notify(self, _sender, data: bytearray) -> None:
        try:
            pkt = p.parse(bytes(data), scrambled=True)
        except Exception:
            return
        waiter = self._waiters.pop(pkt.serial, None)
        if waiter and not waiter.done():
            waiter.set_result(pkt)

    async def connect(self) -> None:
        last_err: Exception | None = None
        for attempt in range(CONNECT_ATTEMPTS):
            target = self.address
            if attempt > 0:
                await asyncio.sleep(0.8)
                try:
                    found = await BleakScanner.find_device_by_address(self.address, timeout=4.0)
                    if found is not None:
                        target = found
                except Exception:
                    pass
            client = BleakClient(target, timeout=CONNECT_TIMEOUT_S)
            try:
                await client.connect()
                self._client = client
                break
            except (BleakError, asyncio.TimeoutError, OSError) as exc:
                last_err = exc
                try:
                    await client.disconnect()
                except Exception:
                    pass
        else:
            raise RuntimeError(f"Unable to connect to BLE device {self.address}: {last_err}")

        services = {s.uuid.lower() for s in self._client.services}
        if safety.CONFIG_SERVICE_UUID not in services:
            await self.close()
            raise RuntimeError(
                f"Device {self.address} does not expose KeyLinker config service {safety.CONFIG_SERVICE_UUID}"
            )
        safety.assert_safe_service(safety.CONFIG_SERVICE_UUID)
        await self._client.start_notify(safety.CONFIG_NOTIFY_UUID, self._on_notify)

    async def close(self) -> None:
        if self._client is None:
            return
        try:
            if self._client.is_connected:
                try:
                    pkt = p.build(p.Op.NORMAL_MODE, p.NORMAL_MODE_PAYLOAD, serial=self._serial.next())
                    safety.assert_safe_packet(pkt)
                    await self._client.write_gatt_char(safety.CONFIG_WRITE_UUID, pkt, response=True)
                    await asyncio.sleep(0.08)
                except Exception:
                    pass
                try:
                    await self._client.stop_notify(safety.CONFIG_NOTIFY_UUID)
                except Exception:
                    pass
                try:
                    await self._client.disconnect()
                except Exception:
                    pass
        finally:
            self._client = None

    async def _send(self, packet: bytes, serial: int, *, expect_reply: bool = True) -> p.Packet | None:
        if self._client is None or not self._client.is_connected:
            raise RuntimeError("BLE session is not connected")
        safety.assert_safe_packet(packet)
        loop = asyncio.get_running_loop()
        future: asyncio.Future = loop.create_future()
        if expect_reply:
            self._waiters[serial] = future
        await self._client.write_gatt_char(safety.CONFIG_WRITE_UUID, packet, response=True)
        if not expect_reply:
            return None
        try:
            return await asyncio.wait_for(future, self.timeout)
        except asyncio.TimeoutError:
            self._waiters.pop(serial, None)
            return None

    async def query(self, opcode: p.Op, payload: bytes = b"") -> p.Packet | None:
        serial = self._serial.next()
        return await self._send(p.build(opcode, payload, serial=serial), serial)

    async def read_body(self, opcode: p.Op, payload: bytes = b"") -> p.Body | None:
        first = await self.query(opcode, payload)
        if first is None or not first.crc_valid:
            return None
        body = p.unwrap(first.payload)
        index = 0
        while not body.complete and index < 8:
            index += 1
            nxt = (bytes([index]) + payload[1:]) if len(payload) >= 2 else bytes([index])
            more = await self.query(opcode, nxt)
            if more is None or not more.crc_valid:
                break
            body = p.Body(declared=body.declared, data=body.data + more.payload)
        return body

    async def read_identity(self) -> tuple[str, p.DeviceInfo]:
        name_body = await self.read_body(p.Op.READ_NAME, bytes([0]))
        dev_name = name_body.as_text() if name_body else ""
        pkt = await self.query(p.Op.READ_VID_PID_VERSION)
        if pkt is None or not pkt.crc_valid:
            raise RuntimeError("Controller did not reply to READ_VID_PID_VERSION (0x91)")
        self._info = p.parse_identity_reply(pkt.payload)
        return dev_name, self._info

    async def read_capabilities(self) -> p.Capabilities:
        body = await self.read_body(p.Op.HOST_MENU, bytes([0, p.MenuKind.MENU]))
        if body is None:
            raise RuntimeError("Controller did not reply to HOST_MENU capability query (0xB0)")
        self._caps = p.parse_capabilities(body)
        return self._caps

    async def read_curves(self, kind: str) -> list[p.Curve]:
        op = p.Op.HOST_STICK if kind == "sticks" else p.Op.HOST_TRIGGER
        scale = p.STICK_MAX_PROGRESS if kind == "sticks" else p.TRIGGER_MAX_PROGRESS
        body = await self.read_body(op, bytes([0]))
        if body is None:
            raise RuntimeError(f"No reply to {kind} query")
        return p.parse_curves(body, scale)

    async def read_motor(self) -> tuple[int, int, int | None, bytes]:
        body = await self.read_body(p.Op.HOST_MOTOR, bytes([0]))
        if body is None or len(body.data) < 2:
            raise RuntimeError("No reply to HOST_MOTOR (0xB3)")
        left_pct = round(body.data[0] * 100 / 255)
        right_pct = round(body.data[1] * 100 / 255)
        shutdown_min = None
        if len(body.data) >= p.SHUTDOWN_OFFSET + p.SHUTDOWN_WIDTH:
            shutdown_min = p.parse_shutdown(body.data)
        return left_pct, right_pct, shutdown_min, bytes(body.data)

    async def read_changekey_sources(self) -> list[int]:
        body = await self.read_body(p.Op.HOST_MENU, bytes([0, p.MenuKind.CHANGEKEY_SUPPORT]))
        if body is None:
            return list(p.CHANGEKEY_DEFAULT_SOURCES)
        try:
            return p.decode_key_list(body.data)
        except ValueError:
            return list(p.CHANGEKEY_DEFAULT_SOURCES)

    async def read_remappings(self, sources: list[int]) -> dict[int, int]:
        body = await self.read_body(p.Op.HOST_CHANGEKEY, bytes([0]))
        if body is None:
            raise RuntimeError("No reply to HOST_CHANGEKEY (0xB6)")
        if body.declared == 0:
            return {}
        return p.parse_changekey(sources, body.data)

    async def read_macro_layout(self) -> p.MaskLayout:
        body = await self.read_body(p.Op.HOST_MENU, bytes([0, p.MenuKind.MACRO_SUPPORT]))
        if body is None:
            return p.DEFAULT_LAYOUT
        try:
            return p.layout_from_key_list(p.decode_key_list(body.data))
        except ValueError:
            return p.DEFAULT_LAYOUT

    async def read_macro_limits(self, caps: p.Capabilities) -> dict[str, int]:
        if not caps.new_macro_engine:
            return {slot: 42 for slot in caps.macro_slots}
        body = await self.read_body(p.Op.HOST_MENU, bytes([0, p.MenuKind.MACRO_LIMITS]))
        if body is None:
            return {slot: 42 for slot in caps.macro_slots}
        try:
            return caps.slot_limits(p.decode_macro_limits(body.data))
        except ValueError:
            return {slot: 42 for slot in caps.macro_slots}

    async def read_macro_slot(self, slot: int) -> p.MacroProgram | None:
        index = slot - 1
        first = await self.query(p.Op.HOST_MACRO, bytes([0, index]))
        if first is None or not first.crc_valid or not first.payload:
            return None
        declared = first.payload[0]
        if declared == 0:
            return None
        data = bytearray(first.payload[1:])
        pos = 1
        while len(data) < declared and pos < 16:
            more = await self.query(p.Op.HOST_MACRO, bytes([pos, index]))
            if more is None or not more.crc_valid:
                break
            data.extend(more.payload)
            pos += 1
        return p.parse_macro_payload(bytes([declared]) + bytes(data))

    async def read_snapshot(self, advertised_name: str = "") -> ControllerSnapshot:
        dev_name, info = await self.read_identity()
        caps = await self.read_capabilities()
        sticks = await self.read_curves("sticks") if caps.sticks else []
        triggers = await self.read_curves("triggers") if caps.triggers else []
        m_left, m_right, shut_min, m_raw = (
            await self.read_motor() if caps.motors else (50, 50, None, b"")
        )
        ck_sources: list[int] = []
        remaps: dict[int, int] = {}
        if caps.changekey:
            ck_sources = await self.read_changekey_sources()
            remaps = await self.read_remappings(ck_sources)

        macro_layout = p.DEFAULT_LAYOUT
        macro_limits: dict[str, int] = {}
        macros: dict[int, p.MacroProgram] = {}
        if caps.macros:
            macro_layout = await self.read_macro_layout()
            macro_limits = await self.read_macro_limits(caps)
            for idx in range(1, len(caps.macro_slots) + 1):
                prog = await self.read_macro_slot(idx)
                if prog is not None:
                    macros[idx] = prog

        return ControllerSnapshot(
            address=self.address,
            advertised_name=advertised_name,
            device_name=dev_name,
            device_info=info,
            capabilities=caps,
            sticks=sticks,
            triggers=triggers,
            motor_left_pct=m_left,
            motor_right_pct=m_right,
            shutdown_minutes=shut_min,
            motor_raw=m_raw,
            changekey_sources=ck_sources,
            remappings=remaps,
            macro_layout=macro_layout,
            macro_limits=macro_limits,
            macros=macros,
        )

    async def write_curves(self, kind: str, channels: list[p.Curve]) -> list[p.Curve]:
        for ch in channels:
            ch.validate()
        payload = p.build_curves(channels)
        if len(payload) + p.FRAME_OVERHEAD > p.MAX_PACKET:
            raise RuntimeError(f"{kind} payload ({len(payload)}B) exceeds {p.MAX_PACKET}B limit")
        write_op = p.Op.WRITE_STICK if kind == "sticks" else p.Op.WRITE_TRIGGER
        serial = p.save_button_serial(slot=0, counter=self._next_save_counter())
        pkt = p.build(
            write_op,
            payload,
            serial=serial,
            length_field=p.host_length(len(payload), self._next_host_counter()),
        )
        ack = await self._send(pkt, serial, expect_reply=True)
        safety.assert_write_ack(ack, f"write_{kind}")
        got = await self.read_curves(kind)
        if got != channels:
            raise RuntimeError(f"Read-back verification failed for {kind}: expected {channels}, got {got}")
        return got

    async def write_motor_and_sleep(
        self, left_pct: int, right_pct: int, shutdown_minutes: int | None
    ) -> tuple[int, int, int | None]:
        body = await self.read_body(p.Op.HOST_MOTOR, bytes([0]))
        if body is None or len(body.data) < 2:
            raise RuntimeError("Cannot write motor/sleep: failed to read current 0xB3 record")
        data = bytearray(body.data)
        left_raw = max(0, min(255, round(left_pct * 255 / 100)))
        right_raw = max(0, min(255, round(right_pct * 255 / 100)))
        data[0] = left_raw
        data[1] = right_raw
        if len(data) >= p.SHUTDOWN_OFFSET + p.SHUTDOWN_WIDTH:
            data[p.SHUTDOWN_OFFSET : p.SHUTDOWN_OFFSET + p.SHUTDOWN_WIDTH] = p.encode_shutdown(
                shutdown_minutes
            )
        payload = bytes([body.declared]) + bytes(data)
        serial = p.save_button_serial(slot=0, counter=self._next_save_counter())
        pkt = p.build(
            p.Op.WRITE_MOTOR,
            payload,
            serial=serial,
            length_field=p.host_length(len(payload), self._next_host_counter()),
        )
        ack = await self._send(pkt, serial, expect_reply=True)
        safety.assert_write_ack(ack, "write_motor")

        got_l, got_r, got_shut, got_raw = await self.read_motor()
        if got_raw[0] != left_raw or got_raw[1] != right_raw:
            raise RuntimeError("Motor strength read-back verification failed")
        if len(data) >= p.SHUTDOWN_OFFSET + p.SHUTDOWN_WIDTH and got_shut != shutdown_minutes:
            raise RuntimeError(
                f"Auto-sleep read-back mismatch: expected {shutdown_minutes}, got {got_shut}"
            )
        return got_l, got_r, got_shut

    async def write_remappings(self, changes: dict[int, int]) -> dict[int, int]:
        sources = await self.read_changekey_sources()
        targets = [changes.get(src, src) for src in sources]
        payload = p.build_changekey_payload(sources, targets)
        for chunk_idx, offset in enumerate(range(0, len(payload), p.CHANGEKEY_CHUNK_SIZE)):
            chunk = payload[offset : offset + p.CHANGEKEY_CHUNK_SIZE]
            serial = p.save_button_serial(slot=chunk_idx, counter=self._next_save_counter())
            pkt = p.build(
                p.Op.WRITE_CHANGEKEY,
                chunk,
                serial=serial,
                length_field=p.host_length(len(chunk), self._next_host_counter()),
            )
            ack = await self._send(pkt, serial, expect_reply=True)
            safety.assert_write_ack(ack, f"write_remapping_chunk_{chunk_idx}")
            await asyncio.sleep(0.15)
        return await self.read_remappings(sources)

    async def write_macro(
        self, slot: int, sequence: str, loop_ms: int = 0
    ) -> p.MacroProgram | None:
        layout = await self.read_macro_layout()
        steps = p.parse_sequence(sequence)
        # Re-encode steps using the device's own layout
        # parse_sequence uses DEFAULT_LAYOUT; rebuild mask if layout differs
        if layout != p.DEFAULT_LAYOUT:
            rebuilt = []
            for st in steps:
                names = p.describe_mask(st.mask, p.DEFAULT_LAYOUT)
                if not names:
                    rebuilt.append(p.MacroStep(mask=layout.neutral, duration_ms=st.duration_ms))
                else:
                    items = [p.parse_token(n) for n in names]
                    rebuilt.append(p.MacroStep(mask=p.mask_for(items, layout), duration_ms=st.duration_ms))
            steps = rebuilt

        payload = p.build_macro_payload(steps, loop_interval_ms=loop_ms)
        packets = p.build_macro_writes(payload, slot=slot - 1, start_counter=self._next_save_counter())
        for pkt in packets:
            serial = p.unscramble(pkt)[2]
            ack = await self._send(pkt, serial, expect_reply=True)
            safety.assert_write_ack(ack, f"write_macro_slot_{slot}")
            await asyncio.sleep(0.15)
        return await self.read_macro_slot(slot)

    async def clear_macro(self, slot: int) -> None:
        pkt = p.build_macro_write(
            p.MACRO_CLEAR, slot=slot - 1, chunk=0, counter=self._next_save_counter()
        )
        serial = p.unscramble(pkt)[2]
        ack = await self._send(pkt, serial, expect_reply=True)
        safety.assert_write_ack(ack, f"clear_macro_slot_{slot}")

    async def factory_reset(self, second_generation: bool) -> None:
        pkt = p.build_recover(second_generation=second_generation, serial=self._next_save_counter())
        serial = p.unscramble(pkt)[2]
        ack = await self._send(pkt, serial, expect_reply=True)
        safety.assert_write_ack(ack, "factory_reset")
