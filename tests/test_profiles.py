"""Profile and automatic backup tests."""

from pathlib import Path

import pytest

from app.core import profiles
from app.core import protocol as p


def test_profile_save_load_roundtrip(tmp_path: Path):
    prof = profiles.ControllerProfile(
        profile_name="test_balanced",
        description="Unit test profile",
        device={"ble_mac": "98:B6:ED:00:00:01"},
        sticks=[
            p.Curve(10, 39, (95, 78), (180, 162), 0),
            p.Curve(10, 39, (95, 78), (180, 162), 0),
        ],
        motor_left_pct=50,
        motor_right_pct=50,
        shutdown_minutes=5,
        has_motor=True,
    )
    saved = profiles.save_profile(prof, tmp_path)
    loaded = profiles.load_profile(saved)
    assert loaded.profile_name == "test_balanced"
    assert loaded.sticks == prof.sticks
    assert loaded.shutdown_minutes == 5


def test_prewrite_backup_preserves_orig_snapshot(tmp_path: Path):
    prof1 = profiles.ControllerProfile(profile_name="first")
    prof2 = profiles.ControllerProfile(profile_name="second")
    p1 = profiles.save_prewrite_backup("98:B6:ED:00:00:01", prof1, tmp_path)
    p2 = profiles.save_prewrite_backup("98:B6:ED:00:00:01", prof2, tmp_path)
    assert p1.name == "orig_snapshot.json"
    assert p2.name.startswith("backup_")
    assert len(profiles.list_backups("98:B6:ED:00:00:01", tmp_path)) == 2


def test_sanitize_blocks_traversal_and_reserved_names(tmp_path: Path):
    for bad_name in ("..", "../../evil", "CON", "nul", "COM1", "..."):
        prof = profiles.ControllerProfile(profile_name=bad_name)
        saved = profiles.save_profile(prof, tmp_path)
        assert saved.resolve().is_relative_to(tmp_path.resolve())
        assert saved.stem.upper() not in profiles.WINDOWS_RESERVED


def test_load_profile_rejects_oversized_json(tmp_path: Path):
    big = tmp_path / "huge.json"
    big.write_text("{" + (" " * (profiles.MAX_PROFILE_BYTES + 10)) + "}", encoding="utf-8")
    with pytest.raises(ValueError, match="size limit"):
        profiles.load_profile(big)
