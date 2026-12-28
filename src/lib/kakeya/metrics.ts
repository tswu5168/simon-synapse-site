import type { Direction3, SegmentInstance } from "./types";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const DEGREES = 180 / Math.PI;

const dot = (a: Direction3, b: Direction3) => a.x * b.x + a.y * b.y + a.z * b.z;

/** 線段沒有頭尾之分，所以正反兩個方向視為同一個方向。 */
export function nearestLine(
  directions: readonly Direction3[],
  target: Direction3,
): { index: number; degrees: number } {
  let best = -1;
  let index = -1;
  directions.forEach((direction, i) => {
    const value = Math.abs(dot(direction, target));
    if (value > best) {
      best = value;
      index = i;
    }
  });
  return { index, degrees: Math.acos(Math.min(1, best)) * DEGREES };
}

/** 任選一個方向，離最近的線段最多差幾度（以均勻分布的測試方向估算）。 */
export function largestGapDegrees(
  directions: readonly Direction3[],
  probes = 1600,
): number {
  let worst = 1;
  for (let i = 0; i < probes; i += 1) {
    // 正反同向，只需檢查上半球
    const y = (i + 0.5) / probes;
    const radius = Math.sqrt(1 - y * y);
    const theta = i * GOLDEN_ANGLE + 0.7;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    let best = 0;
    for (const d of directions) {
      const value = Math.abs(d.x * x + d.y * y + d.z * z);
      if (value > best) best = value;
    }
    if (best < worst) worst = best;
  }
  return Math.acos(Math.min(1, worst)) * DEGREES;
}

/**
 * 細管擠在一起後的體積，占「全部分開擺」總體積的比例（0～1）。
 * 在細管內均勻取點，數每一點同時落在幾根管子裡；1／m 的平均就是這個比例。
 */
export function occupiedShare(
  segments: readonly SegmentInstance[],
  tubeRadius: number,
  samples = 3000,
): number {
  if (segments.length === 0) return 0;
  const limit = tubeRadius * tubeRadius * (1 + 1e-9);
  let total = 0;
  for (let i = 0; i < samples; i += 1) {
    const { center, direction } = segments[i % segments.length];
    // 低差異序列，結果固定、不會每次跳動
    const along = ((i * 0.7548776662466927) % 1) - 0.5;
    const radial = Math.sqrt((i * 0.5698402909980532) % 1) * tubeRadius;
    const angle = i * GOLDEN_ANGLE;
    const helper =
      Math.abs(direction.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
    let ux = direction.y * helper.z - direction.z * helper.y;
    let uy = direction.z * helper.x - direction.x * helper.z;
    let uz = direction.x * helper.y - direction.y * helper.x;
    const size = Math.hypot(ux, uy, uz);
    ux /= size;
    uy /= size;
    uz /= size;
    const vx = direction.y * uz - direction.z * uy;
    const vy = direction.z * ux - direction.x * uz;
    const vz = direction.x * uy - direction.y * ux;
    const c = Math.cos(angle) * radial;
    const s = Math.sin(angle) * radial;
    const px = center.x + direction.x * along + ux * c + vx * s;
    const py = center.y + direction.y * along + uy * c + vy * s;
    const pz = center.z + direction.z * along + uz * c + vz * s;

    let covered = 0;
    for (const other of segments) {
      const dx = px - other.center.x;
      const dy = py - other.center.y;
      const dz = pz - other.center.z;
      const t =
        dx * other.direction.x + dy * other.direction.y + dz * other.direction.z;
      if (t < -0.5000001 || t > 0.5000001) continue;
      if (dx * dx + dy * dy + dz * dz - t * t <= limit) covered += 1;
    }
    total += 1 / Math.max(1, covered);
  }
  return total / samples;
}

/** 細管合起來的體積，占「剛好包住它們的圓球」的比例（0～1）。 */
export function filledShareOfBall(
  segments: readonly SegmentInstance[],
  tubeRadius: number,
): number {
  if (segments.length === 0) return 0;
  const reach = Math.max(
    ...segments.map(({ center }) => Math.hypot(center.x, center.y, center.z)),
  );
  const ball = (4 / 3) * Math.PI * (0.5 + reach) ** 3;
  const tubes = segments.length * Math.PI * tubeRadius ** 2;
  return (tubes * occupiedShare(segments, tubeRadius)) / ball;
}
