"""Guided stick auto-calibration math for KeyLinker controllers."""

from __future__ import annotations

import math
from dataclasses import dataclass

from . import protocol as p

SECTOR_COUNT = 36


@dataclass(frozen=True)
class StickCalibrationResult:
    side: str
    rest_max_radius: float
    min_axis_reach: float
    max_axis_reach: float
    reach_left: float
    reach_right: float
    reach_up: float
    reach_down: float
    sectors_covered: int
    raw_circularity_error_pct: float
    recommended_curve: p.Curve
    outer_preserved: bool = False


def compute_stick_calibration(
    side: str,
    rest_samples: list[tuple[float, float]],
    rotation_samples: list[tuple[float, float]],
    base_flags: int = 0,
    current_outer_deadzone: int = 92,
    current_curve: p.Curve | None = None,
) -> StickCalibrationResult:
    """Analyze rest jitter and full-circle rotation samples into a Curve.

    Rest samples determine `inner_deadzone` (in 0-100 progress units) with a
    small safety margin. Rotation samples determine directional reach and the
    `outer_deadzone` (stored as `outer_raw = 100 - outer_deadzone`) so that the
    weakest cardinal direction reliably hits 100% output, along with a balanced
    2-point response curve.
    """
    if not rest_samples:
        rest_radii = [0.05]
    else:
        rest_radii = [math.hypot(x, y) for x, y in rest_samples]
    rest_radii.sort()
    p99_idx = min(len(rest_radii) - 1, int(len(rest_radii) * 0.99))
    rest_max = rest_radii[p99_idx]

    # Convert normalized radius [0..1] to 0..100 progress + 3% margin, clamped 4..25
    inner_dz = max(4, min(25, math.ceil(rest_max * 100.0) + 3))

    if not rotation_samples:
        raise ValueError("No rotation samples recorded")

    reach_left = max((abs(x) for x, _ in rotation_samples if x < 0), default=0.0)
    reach_right = max((x for x, _ in rotation_samples if x > 0), default=0.0)
    reach_up = max((y for _, y in rotation_samples if y > 0), default=0.0)
    reach_down = max((abs(y) for _, y in rotation_samples if y < 0), default=0.0)

    sector_max = [0.0] * SECTOR_COUNT
    for x, y in rotation_samples:
        r = math.hypot(x, y)
        if r >= 0.45:
            angle = math.atan2(y, x)
            if angle < 0:
                angle += 2.0 * math.pi
            idx = int(angle / (2.0 * math.pi) * SECTOR_COUNT) % SECTOR_COUNT
            if r > sector_max[idx]:
                sector_max[idx] = r

    active_sectors = [r for r in sector_max if r > 0.0]
    sectors_covered = len(active_sectors)
    if sectors_covered < 12:
        raise ValueError(
            f"Insufficient rotation coverage ({sectors_covered}/36 sectors). "
            "Rotate the stick smoothly around the full rim."
        )

    circ_err = sum(abs(r - 1.0) for r in active_sectors) / sectors_covered * 100.0

    # Use the weakest cardinal axis (or 10th percentile of active rim sectors)
    # so the stick reliably hits 1.0 in every direction without over-clipping.
    cardinal_reaches = [reach_left, reach_right, reach_up, reach_down]
    min_reach = min(cardinal_reaches)
    max_reach = max(cardinal_reaches)

    # Recover unscaled hardware reach using the controller's active outer deadzone,
    # so re-calibrating an already-calibrated stick does not undo its outer scaling.
    is_already_optimal = min_reach >= 0.975 and circ_err <= 2.5
    if is_already_optimal:
        target_outer_pct = max(max(inner_dz + 15, 50), min(96, int(current_outer_deadzone)))
        outer_preserved = True
    else:
        effective_min_reach = min_reach * (max(30, min(100, current_outer_deadzone)) / 100.0)
        # Outer deadzone in KeyLinker UI % (e.g. 61% means outer_raw = 39).
        # Clamp between 50% and 96% so inner < outer always holds safely.
        target_outer_pct = max(max(inner_dz + 15, 50), min(96, math.floor(effective_min_reach * 100.0) - 2))
        outer_preserved = False
    outer_raw = p.STICK_MAX_PROGRESS - target_outer_pct

    # Compute balanced 2-point curve: if outer scaling compresses travel (outer_pct < 85),
    # slightly soften early slope so center aiming remains controllable.
    if is_already_optimal and current_curve is not None:
        p1 = current_curve.point1
        p2 = current_curve.point2
    elif target_outer_pct >= 88:
        p1 = p.LINEAR_POINT1
        p2 = p.LINEAR_POINT2
    else:
        compression = (92 - target_outer_pct) / 37.0  # 0.0 .. ~1.0
        p1_x = round(85 + 12 * compression)
        p1_y = round(85 - 8 * compression)
        p2_x = round(170 + 12 * compression)
        p2_y = round(170 - 8 * compression)
        p1 = (max(20, min(120, p1_x)), max(20, min(120, p1_y)))
        p2 = (max(p1[0] + 20, min(225, p2_x)), max(p1[1] + 20, min(225, p2_y)))

    curve = p.Curve(
        inner_deadzone=inner_dz,
        outer_raw=outer_raw,
        point1=p1,
        point2=p2,
        flags=base_flags,
        max_progress=p.STICK_MAX_PROGRESS,
    )
    curve.validate()

    return StickCalibrationResult(
        side=side,
        rest_max_radius=rest_max,
        min_axis_reach=min_reach,
        max_axis_reach=max_reach,
        reach_left=reach_left,
        reach_right=reach_right,
        reach_up=reach_up,
        reach_down=reach_down,
        sectors_covered=sectors_covered,
        raw_circularity_error_pct=circ_err,
        recommended_curve=curve,
        outer_preserved=outer_preserved,
    )


def count_covered_sectors(samples: list[tuple[float, float]]) -> tuple[int, int]:
    """Return (left_covered, right_covered) out of 36 sectors for live wizard UI."""
    left_set: set[int] = set()
    right_set: set[int] = set()
    for lx, ly, rx, ry in samples:
        if math.hypot(lx, ly) >= 0.45:
            ang = math.atan2(ly, lx)
            if ang < 0:
                ang += 2.0 * math.pi
            left_set.add(int(ang / (2.0 * math.pi) * SECTOR_COUNT) % SECTOR_COUNT)
        if math.hypot(rx, ry) >= 0.45:
            ang = math.atan2(ry, rx)
            if ang < 0:
                ang += 2.0 * math.pi
            right_set.add(int(ang / (2.0 * math.pi) * SECTOR_COUNT) % SECTOR_COUNT)
    return len(left_set), len(right_set)


class RotationTracker:
    """Tracks unwrapped full-circle stick turns (CW or CCW) and samples."""

    def __init__(self) -> None:
        self.prev_angle: float | None = None
        self.accumulated_rad: float = 0.0
        self.samples: list[tuple[float, float]] = []

    def reset(self) -> None:
        self.prev_angle = None
        self.accumulated_rad = 0.0
        self.samples.clear()

    def update(self, x: float, y: float) -> None:
        self.samples.append((x, y))
        if math.hypot(x, y) < 0.45:
            return
        angle = math.atan2(y, x)
        if self.prev_angle is not None:
            delta = angle - self.prev_angle
            while delta > math.pi:
                delta -= 2.0 * math.pi
            while delta < -math.pi:
                delta += 2.0 * math.pi
            self.accumulated_rad += delta
        self.prev_angle = angle

    @property
    def turns(self) -> float:
        return abs(self.accumulated_rad) / (2.0 * math.pi)


@dataclass(frozen=True)
class TriggerCalibrationResult:
    side: str
    rest_max: float
    max_pull: float
    recommended_curve: p.Curve
    outer_preserved: bool = False


class TriggerPullTracker:
    """Counts full press-and-release trigger pulls and records analog samples."""

    def __init__(self) -> None:
        self.samples: list[float] = []
        self.pulls: int = 0
        self._armed: bool = False

    def reset(self) -> None:
        self.samples.clear()
        self.pulls = 0
        self._armed = False

    def update(self, val: float) -> None:
        self.samples.append(val)
        if val >= 0.65:
            self._armed = True
        elif self._armed and val <= 0.20:
            self.pulls += 1
            self._armed = False


def compute_trigger_calibration(
    side: str,
    rest_samples: list[float],
    pull_samples: list[float],
    base_flags: int = 0,
    current_outer_deadzone: int = 166,
) -> TriggerCalibrationResult:
    """Analyze resting and full-pull trigger samples into a 0..200 Curve."""
    if not rest_samples:
        rest_max = 0.0
    else:
        sorted_rest = sorted(max(0.0, min(1.0, v)) for v in rest_samples)
        p99_idx = min(len(sorted_rest) - 1, int(len(sorted_rest) * 0.99))
        rest_max = sorted_rest[p99_idx]

    inner_dz = max(2, min(40, math.ceil(rest_max * p.TRIGGER_MAX_PROGRESS) + 4))

    if not pull_samples:
        raise ValueError("No trigger pull samples recorded")
    max_pull = max(max(0.0, min(1.0, v)) for v in pull_samples)
    if max_pull < 0.50:
        raise ValueError(
            f"Insufficient trigger travel on {side} ({max_pull * 100:.0f}%). "
            "Pull the trigger all the way down."
        )

    is_already_optimal = max_pull >= 0.98
    if is_already_optimal:
        target_outer_dz = max(max(inner_dz + 20, 100), min(198, int(current_outer_deadzone)))
        outer_preserved = True
    else:
        effective_max_pull = max_pull * (
            max(60, min(p.TRIGGER_MAX_PROGRESS, current_outer_deadzone)) / float(p.TRIGGER_MAX_PROGRESS)
        )
        target_outer_dz = max(
            max(inner_dz + 20, 100),
            min(198, math.floor(effective_max_pull * p.TRIGGER_MAX_PROGRESS) - 4),
        )
        outer_preserved = False
    outer_raw = p.TRIGGER_MAX_PROGRESS - target_outer_dz

    curve = p.Curve(
        inner_deadzone=inner_dz,
        outer_raw=outer_raw,
        point1=p.LINEAR_POINT1,
        point2=p.LINEAR_POINT2,
        flags=base_flags,
        max_progress=p.TRIGGER_MAX_PROGRESS,
    )
    curve.validate()

    return TriggerCalibrationResult(
        side=side,
        rest_max=rest_max,
        max_pull=max_pull,
        recommended_curve=curve,
        outer_preserved=outer_preserved,
    )
