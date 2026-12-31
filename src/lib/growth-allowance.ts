/**
 * 0～18 歲成長津貼試算。
 * 規則依衛福部 2026-12-28、2026-12-31 公布內容：
 * - 未滿 6 歲：每月現金 5,000 元
 * - 滿 6 歲當月至滿 18 歲當月：每月現金 2,500 元，另提撥專戶 2,500 元
 * 2027 年 1 月起算，之前的月份不補發。
 */
export const RULES = {
  startYear: 2027,
  startMonth: 1,
  fullCash: 5000,
  halfCash: 2500,
  halfFund: 2500,
  halfFromAge: 6,
  endAge: 18,
} as const;

export interface Birth {
  year: number;
  /** 1～12 */
  month: number;
}

export interface Phase {
  kind: "full" | "half";
  /** 月序號：年 × 12 + （月 − 1） */
  from: number;
  to: number;
  months: number;
  cashPerMonth: number;
  fundPerMonth: number;
}

export interface Plan {
  birth: number;
  start: number;
  turns6: number;
  turns18: number;
  phases: Phase[];
  cashTotal: number;
  fundTotal: number;
}

export interface YearRow {
  year: number;
  cash: number;
  fund: number;
  cashSum: number;
  /** 這一年滿 18 歲的孩子（從 0 起算）與專戶本金 */
  released: { child: number; amount: number }[];
}

export const toIndex = (year: number, month: number): number => year * 12 + month - 1;
export const fromIndex = (i: number) => ({ year: Math.floor(i / 12), month: (i % 12) + 1 });

export function planFor(birth: Birth): Plan {
  const b = toIndex(birth.year, birth.month);
  const start = toIndex(RULES.startYear, RULES.startMonth);
  const turns6 = b + RULES.halfFromAge * 12;
  const turns18 = b + RULES.endAge * 12;
  const first = Math.max(b, start);
  const phases: Phase[] = [];
  const add = (kind: Phase["kind"], from: number, to: number, cash: number, fund: number) => {
    if (to < from) return;
    phases.push({ kind, from, to, months: to - from + 1, cashPerMonth: cash, fundPerMonth: fund });
  };
  add("full", first, turns6 - 1, RULES.fullCash, 0);
  add("half", Math.max(first, turns6), turns18, RULES.halfCash, RULES.halfFund);
  const sum = (key: "cashPerMonth" | "fundPerMonth") =>
    phases.reduce((n, p) => n + p.months * p[key], 0);
  return {
    birth: b,
    start,
    turns6,
    turns18,
    phases,
    cashTotal: sum("cashPerMonth"),
    fundTotal: sum("fundPerMonth"),
  };
}

export function monthAmount(plan: Plan, index: number): { cash: number; fund: number } {
  const p = plan.phases.find((x) => index >= x.from && index <= x.to);
  return { cash: p?.cashPerMonth ?? 0, fund: p?.fundPerMonth ?? 0 };
}

export function yearlyRows(plans: Plan[]): YearRow[] {
  const active = plans.filter((p) => p.phases.length > 0);
  if (active.length === 0) return [];
  const first = fromIndex(Math.min(...active.map((p) => p.phases[0].from))).year;
  const last = fromIndex(Math.max(...active.map((p) => p.turns18))).year;
  const rows: YearRow[] = [];
  let cashSum = 0;
  for (let year = first; year <= last; year += 1) {
    let cash = 0;
    let fund = 0;
    for (let m = 1; m <= 12; m += 1) {
      for (const p of active) {
        const a = monthAmount(p, toIndex(year, m));
        cash += a.cash;
        fund += a.fund;
      }
    }
    cashSum += cash;
    const released = plans.flatMap((p, child) =>
      p.fundTotal > 0 && fromIndex(p.turns18).year === year ? [{ child, amount: p.fundTotal }] : [],
    );
    rows.push({ year, cash, fund, cashSum, released });
  }
  return rows;
}
