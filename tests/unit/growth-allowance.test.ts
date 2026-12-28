import { describe, expect, it } from "vitest";
import { fromIndex, monthAmount, planFor, toIndex, yearlyRows } from "../../src/lib/growth-allowance";

describe("成長津貼試算", () => {
  it("2027 年 1 月出生：72 個月全額，滿 6 歲當月到滿 18 歲當月共 145 個月半存半領", () => {
    const p = planFor({ year: 2027, month: 1 });
    expect(p.phases.map((x) => [x.kind, x.months])).toEqual([["full", 72], ["half", 145]]);
    expect(p.cashTotal).toBe(72 * 5000 + 145 * 2500);
    expect(p.fundTotal).toBe(362_500);
    expect(p.cashTotal + p.fundTotal).toBe(1_085_000);
  });

  it("滿 6 歲當月就改成半存半領", () => {
    const p = planFor({ year: 2023, month: 5 });
    expect(monthAmount(p, toIndex(2029, 4))).toEqual({ cash: 5000, fund: 0 });
    expect(monthAmount(p, toIndex(2029, 5))).toEqual({ cash: 2500, fund: 2500 });
  });

  it("制度開始前的月份不計", () => {
    const p = planFor({ year: 2023, month: 5 });
    expect(monthAmount(p, toIndex(2026, 12))).toEqual({ cash: 0, fund: 0 });
    expect(p.phases[0].months).toBe(28);
  });

  it("已滿 6 歲的孩子只有半存半領", () => {
    const p = planFor({ year: 2017, month: 1 });
    expect(p.phases).toHaveLength(1);
    expect(p.phases[0].months).toBe(97);
    expect(p.cashTotal).toBe(242_500);
  });

  it("滿 18 歲當月仍計，下個月起不計", () => {
    expect(planFor({ year: 2009, month: 1 }).phases[0].months).toBe(1);
    expect(planFor({ year: 2008, month: 12 }).phases).toHaveLength(0);
  });

  it("還沒出生的孩子從出生月起算", () => {
    const p = planFor({ year: 2027, month: 8 });
    expect(fromIndex(p.phases[0].from)).toEqual({ year: 2027, month: 8 });
    expect(p.cashTotal + p.fundTotal).toBe(1_085_000);
  });

  it("逐年明細加總等於總額，多個孩子也一樣", () => {
    const plans = [planFor({ year: 2023, month: 5 }), planFor({ year: 2017, month: 9 }), planFor({ year: 2008, month: 1 })];
    const rows = yearlyRows(plans);
    const cash = plans.reduce((n, p) => n + p.cashTotal, 0);
    const fund = plans.reduce((n, p) => n + p.fundTotal, 0);
    expect(rows.reduce((n, r) => n + r.cash, 0)).toBe(cash);
    expect(rows.reduce((n, r) => n + r.fund, 0)).toBe(fund);
    expect(rows.at(-1)?.cashSum).toBe(cash);
    expect(rows.flatMap((r) => r.released).map((r) => r.child).sort()).toEqual([0, 1]);
  });

  it("任何出生年月，逐月累加都和總額一致", () => {
    for (let i = toIndex(2008, 1); i <= toIndex(2028, 12); i += 1) {
      const p = planFor(fromIndex(i));
      let cash = 0;
      let fund = 0;
      for (let m = toIndex(2027, 1); m <= toIndex(2047, 12); m += 1) {
        const inRange = m >= i && m <= i + 216;
        if (!inRange) continue;
        if (m < i + 72) cash += 5000;
        else { cash += 2500; fund += 2500; }
      }
      expect([p.cashTotal, p.fundTotal]).toEqual([cash, fund]);
    }
  });
});
