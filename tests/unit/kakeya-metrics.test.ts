import { describe, expect, it } from "vitest";
import { createSegmentInstances, sampleSphereDirections } from "../../src/lib/kakeya/math";
import { filledShareOfBall, largestGapDegrees, nearestLine, occupiedShare } from "../../src/lib/kakeya/metrics";

const segment = (x: number) => ({
  center: { x, y: 0, z: 0 },
  direction: { x: 0, y: 1, z: 0 },
  length: 1 as const,
});

describe("掛谷模型的即時數字", () => {
  it("正反方向視為同一條線", () => {
    const lines = [{ x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }];
    expect(nearestLine(lines, { x: 0, y: -1, z: 0 })).toEqual({ index: 0, degrees: 0 });
  });

  it("只有三個互相垂直的方向時，最大缺口約 54.7 度", () => {
    const axes = [{ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 }];
    expect(largestGapDegrees(axes, 20000)).toBeCloseTo(54.74, 0);
  });

  it("方向越多，最大缺口越小", () => {
    const gaps = [32, 128, 512].map((n) => largestGapDegrees(sampleSphereDirections(n)));
    expect(gaps[0]).toBeGreaterThan(gaps[1]);
    expect(gaps[1]).toBeGreaterThan(gaps[2]);
    expect(gaps[2]).toBeGreaterThan(0);
  });

  it("完全重疊剩一半，完全分開則不變", () => {
    expect(occupiedShare([segment(0), segment(0)], 0.01)).toBeCloseTo(0.5, 5);
    expect(occupiedShare([segment(0), segment(1)], 0.01)).toBe(1);
  });

  it("部分重疊與幾何公式一致", () => {
    // 兩根平行圓柱，圓心距等於半徑：交集面積比 = 2/3 − √3/(2π)
    const lens = 2 / 3 - Math.sqrt(3) / (2 * Math.PI);
    expect(occupiedShare([segment(0), segment(0.01)], 0.01, 40000)).toBeCloseTo(1 - lens / 2, 2);
  });

  it("一根線段占外圍圓球的比例等於體積公式", () => {
    expect(filledShareOfBall([segment(0)], 0.02)).toBeCloseTo((Math.PI * 0.0004) / (Math.PI / 6), 8);
  });

  it("細管越細，填滿圓球的比例越小", () => {
    const all = createSegmentInstances({ count: 512, dispersion: 0, seed: 21 });
    expect(filledShareOfBall(all, 0.003)).toBeLessThan(0.05);
    expect(filledShareOfBall(all, 0.02)).toBeGreaterThan(0.4);
    expect(filledShareOfBall(all, 0.025)).toBeLessThan(1);
  });

  it("全部穿過中心時，比散開時更省空間", () => {
    const make = (dispersion: number) => createSegmentInstances({ count: 320, dispersion, seed: 42 });
    expect(occupiedShare(make(0), 0.02)).toBeLessThan(occupiedShare(make(0.5), 0.02) - 0.05);
  });
});
