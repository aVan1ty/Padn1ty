"""Auto-calibration math tests."""

import math

import pytest

from app.core import calibration


def test_compute_stick_calibration_asymmetric_hall_effect():
    rest = [(0.02, -0.01), (-0.03, 0.02), (0.01, 0.03)] * 20
    # Simulate a stick that reaches 0.68 on +X and ~0.90 elsewhere
    rot = []
    for i in range(72):
        ang = 2 * math.pi * i / 72
        rx = 0.68 if math.cos(ang) > 0 else 0.90
        ry = 0.88
        rot.append((math.cos(ang) * rx, math.sin(ang) * ry))

    res = calibration.compute_stick_calibration("left", rest, rot, current_outer_deadzone=92)
    assert res.sectors_covered == 36
    assert 4 <= res.recommended_curve.inner_deadzone <= 12
    assert 58 <= res.recommended_curve.outer_deadzone <= 64
    res.recommended_curve.validate()


def test_recalibration_on_already_calibrated_stick_preserves_scaling():
    rest = [(0.0, 0.0)] * 20
    # Already calibrated at 61% so XInput reaches 1.00 all around
    rot = [(math.cos(2 * math.pi * i / 72), math.sin(2 * math.pi * i / 72)) for i in range(72)]
    cur = calibration.p.Curve(
        inner_deadzone=6,
        outer_raw=39,
        point1=(100, 78),
        point2=(185, 165),
        flags=0,
        max_progress=calibration.p.STICK_MAX_PROGRESS,
    )
    for _ in range(5):
        res = calibration.compute_stick_calibration(
            "left",
            rest,
            rot,
            current_outer_deadzone=cur.outer_deadzone,
            current_curve=cur,
        )
        assert res.outer_preserved is True
        assert res.recommended_curve.outer_deadzone == 61
        assert res.recommended_curve.point1 == (100, 78)
        assert res.recommended_curve.point2 == (185, 165)
        res.recommended_curve.validate()
        cur = res.recommended_curve


def test_recalibration_on_already_calibrated_trigger_preserves_scaling():
    res = calibration.compute_trigger_calibration(
        "LT",
        [0.0, 0.01, 0.0],
        [0.99, 1.0, 0.98],
        current_outer_deadzone=166,
    )
    assert res.outer_preserved is True
    assert res.recommended_curve.outer_deadzone == 166
    res.recommended_curve.validate()


def test_calibration_rejects_insufficient_sectors():
    rest = [(0.0, 0.0)] * 10
    rot = [(0.8, 0.0)] * 10
    with pytest.raises(ValueError):
        calibration.compute_stick_calibration("right", rest, rot)


def test_rotation_tracker_counts_five_turns_cw_and_ccw():
    tracker = calibration.RotationTracker()
    for step in range(185):
        ang = 2 * math.pi * step / 36
        tracker.update(math.cos(ang) * 0.8, math.sin(ang) * 0.8)
    assert tracker.turns >= 5.0

    tracker.reset()
    for step in range(185):
        ang = -2 * math.pi * step / 36
        tracker.update(math.cos(ang) * 0.8, math.sin(ang) * 0.8)
    assert tracker.turns >= 5.0


def test_trigger_pull_tracker_and_calibration():
    tracker = calibration.TriggerPullTracker()
    for _ in range(3):
        for v in (0.0, 0.4, 0.85, 0.92, 0.4, 0.05):
            tracker.update(v)
    assert tracker.pulls == 3

    res = calibration.compute_trigger_calibration(
        "LT",
        [0.0, 0.01, 0.0],
        tracker.samples,
        current_outer_deadzone=200,
    )
    assert 4 <= res.recommended_curve.inner_deadzone <= 12
    assert 175 <= res.recommended_curve.outer_deadzone <= 185
    res.recommended_curve.validate()
