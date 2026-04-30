
import { WeeklyMaster, MonthlyMaster, DailyMaster, WorkbookData } from '../types';

export const DEFAULT_PAYOUT = 55;

export function num(v: any): number {
  if (v === null || v === undefined || v === "") return 0;
  if (typeof v === "number") return v;
  let x = String(v)
    .replace(/€/g, "")
    .replace(/%/g, "")
    .replace(/\s/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  if (x === "-" || x === "") return 0;
  const n = Number(x);
  return Number.isFinite(n) ? n : 0;
}

export function safeDiv(a: number, b: number): number | null {
  if (b === null || b === undefined || b === 0) return null;
  return a / b;
}

export function getTrainingCutoff(monthlyRows: MonthlyMaster[]): string {
  const completeMonths = monthlyRows.filter(r => {
    const partial = Number(r.period_partial_finance_flag || 0);
    const soci = num(r.finance_soci_total);
    const investimento = num(r.finance_investimento);
    return partial === 0 && soci > 0 && investimento > 0;
  });

  completeMonths.sort((a, b) => new Date(a.month_key).getTime() - new Date(b.month_key).getTime());

  const latest = completeMonths.length
    ? completeMonths[completeMonths.length - 1].month_key
    : "2026-02";

  return latest <= "2026-02" ? "2026-02" : latest;
}

export interface MMMModelRow {
  week_start: string;
  week_end: string;
  month_key: string;
  training_flag: number;
  holdout_flag: number;
  forecast_flag: number;
  spend_digital: number;
  spend_ctc: number;
  spend_total: number;
  clicks_digital: number;
  clicks_ctc: number;
  impressions_digital: number;
  impressions_ctc: number;
  cpc_digital: number | null;
  cpc_ctc: number | null;
  ctr_digital: number | null;
  ctr_ctc: number | null;
  soci_digital: number;
  soci_ctc: number;
  soci_total: number;
  cvr_digital: number | null;
  cvr_ctc: number | null;
  call_chiamate_ctc: number;
  call_chiamate_cart_rec: number;
  red_ctc: number | null;
  red_cart_rec: number | null;
}

export const MMM_LOCKED_SOURCE = {
  mode: "LOCKED_APPROVED_SCENARIOS",
  trainingCutoff: "2026-02",
  forecastMonths: [
    "2026-03","2026-04","2026-05","2026-06","2026-07",
    "2026-08","2026-09","2026-10","2026-11","2026-12"
  ],
  seasonality: {
    "2026-03": 1.10,
    "2026-04": 1.11,
    "2026-05": 0.90,
    "2026-06": 0.86,
    "2026-07": 0.89,
    "2026-08": 0.84,
    "2026-09": 1.17,
    "2026-10": 1.06,
    "2026-11": 1.00,
    "2026-12": 1.06
  } as Record<string, number>,
  anchors: {
    "2026-03": {
      digital: { A: { budget: 17940, soci: 416, mcac: 46 }, B: { budget: 24480, soci: 488, mcac: 53 }, C: { budget: 33232, soci: 547, mcac: 61 } },
      ctc:     { A: { budget: 5060,  soci: 104, mcac: 54 }, B: { budget: 9520,  soci: 130, mcac: 72 }, C: { budget: 16368, soci: 173, mcac: 95 } },
      totale:  { A: { budget: 23000, soci: 520, mcac: 49 }, B: { budget: 34000, soci: 618, mcac: 55 }, C: { budget: 49600, soci: 720, mcac: 64 } }
    },
    "2026-04": {
      digital: { A: { budget: 17940, soci: 420, mcac: 46 }, B: { budget: 24140, soci: 490, mcac: 52 }, C: { budget: 33601, soci: 555, mcac: 60 } },
      ctc:     { A: { budget: 5060,  soci: 105, mcac: 54 }, B: { budget: 9860,  soci: 130, mcac: 74 }, C: { budget: 16549, soci: 175, mcac: 95 } },
      totale:  { A: { budget: 23000, soci: 525, mcac: 48 }, B: { budget: 34000, soci: 620, mcac: 54 }, C: { budget: 50150, soci: 730, mcac: 63 } }
    },
    "2026-05": {
      digital: { A: { budget: 15785, soci: 340, mcac: 50 }, B: { budget: 20300, soci: 417, mcac: 54 }, C: { budget: 29106, soci: 471, mcac: 63 } },
      ctc:     { A: { budget: 4715,  soci: 85,  mcac: 60 }, B: { budget: 8700,  soci: 111, mcac: 77 }, C: { budget: 14994, soci: 149, mcac: 101 } },
      totale:  { A: { budget: 20500, soci: 425, mcac: 52 }, B: { budget: 29000, soci: 528, mcac: 55 }, C: { budget: 44100, soci: 620, mcac: 67 } }
    },
    "2026-06": {
      digital: { A: { budget: 15015, soci: 324, mcac: 51 }, B: { budget: 19600, soci: 403, mcac: 54 }, C: { budget: 28380, soci: 456, mcac: 64 } },
      ctc:     { A: { budget: 4485,  soci: 81,  mcac: 61 }, B: { budget: 8400,  soci: 107, mcac: 78 }, C: { budget: 14620, soci: 144, mcac: 102 } },
      totale:  { A: { budget: 19500, soci: 405, mcac: 53 }, B: { budget: 28000, soci: 510, mcac: 55 }, C: { budget: 43000, soci: 600, mcac: 67 } }
    },
    "2026-07": {
      digital: { A: { budget: 15580, soci: 336, mcac: 50 }, B: { budget: 20010, soci: 417, mcac: 54 }, C: { budget: 28665, soci: 471, mcac: 63 } },
      ctc:     { A: { budget: 4920,  soci: 84,  mcac: 62 }, B: { budget: 8990,  soci: 111, mcac: 79 }, C: { budget: 15435, soci: 149, mcac: 103 } },
      totale:  { A: { budget: 20500, soci: 420, mcac: 52 }, B: { budget: 29000, soci: 528, mcac: 55 }, C: { budget: 44100, soci: 620, mcac: 66 } }
    },
    "2026-08": {
      digital: { A: { budget: 14440, soci: 316, mcac: 52 }, B: { budget: 18975, soci: 395, mcac: 55 }, C: { budget: 27593, soci: 448, mcac: 64 } },
      ctc:     { A: { budget: 4560,  soci: 79,  mcac: 63 }, B: { budget: 8525,  soci: 105, mcac: 80 }, C: { budget: 14857, soci: 142, mcac: 105 } },
      totale:  { A: { budget: 19000, soci: 395, mcac: 54 }, B: { budget: 27500, soci: 500, mcac: 55 }, C: { budget: 42450, soci: 590, mcac: 68 } }
    },
    "2026-09": {
      digital: { A: { budget: 18480, soci: 440, mcac: 45 }, B: { budget: 25560, soci: 517, mcac: 53 }, C: { budget: 35972, soci: 593, mcac: 60 } },
      ctc:     { A: { budget: 5520,  soci: 110, mcac: 52 }, B: { budget: 10440, soci: 138, mcac: 72 }, C: { budget: 16928, soci: 187, mcac: 90 } },
      totale:  { A: { budget: 24000, soci: 550, mcac: 47 }, B: { budget: 36000, soci: 655, mcac: 54 }, C: { budget: 52900, soci: 780, mcac: 62 } }
    },
    "2026-10": {
      digital: { A: { budget: 17100, soci: 400, mcac: 47 }, B: { budget: 23100, soci: 474, mcac: 54 }, C: { budget: 32495, soci: 532, mcac: 62 } },
      ctc:     { A: { budget: 5400,  soci: 100, mcac: 58 }, B: { budget: 9900,  soci: 126, mcac: 76 }, C: { budget: 16005, soci: 168, mcac: 96 } },
      totale:  { A: { budget: 22500, soci: 500, mcac: 50 }, B: { budget: 33000, soci: 600, mcac: 55 }, C: { budget: 48500, soci: 700, mcac: 65 } }
    },
    "2026-11": {
      digital: { A: { budget: 16125, soci: 376, mcac: 48 }, B: { budget: 21735, soci: 453, mcac: 55 }, C: { budget: 30921, soci: 509, mcac: 63 } },
      ctc:     { A: { budget: 5375,  soci: 94,  mcac: 59 }, B: { budget: 9765,  soci: 120, mcac: 78 }, C: { budget: 15929, soci: 161, mcac: 99 } },
      totale:  { A: { budget: 21500, soci: 470, mcac: 51 }, B: { budget: 31500, soci: 573, mcac: 55 }, C: { budget: 46850, soci: 670, mcac: 66 } }
    },
    "2026-12": {
      digital: { A: { budget: 17480, soci: 400, mcac: 47 }, B: { budget: 23100, soci: 474, mcac: 54 }, C: { budget: 32864, soci: 540, mcac: 62 } },
      ctc:     { A: { budget: 5520,  soci: 100, mcac: 58 }, B: { budget: 9900,  soci: 126, mcac: 76 }, C: { budget: 16186, soci: 170, mcac: 95 } },
      totale:  { A: { budget: 23000, soci: 500, mcac: 49 }, B: { budget: 33000, soci: 600, mcac: 54 }, C: { budget: 49050, soci: 710, mcac: 64 } }
    }
  } as Record<string, any>,
  validation: {
    marchHoldout: {
      realSoci: 655,
      realMargin: -5521.72,
      predictedSoci: 641,
      predictedMargin: -6291.70
    },
    aprilObservedToDate: {
      observedSoci: 513,
      observedMargin: -931,
      modelObservedSoci: 519,
      modelObservedMargin: -1030,
      pacingShare: 0.776
    },
    aprilNowcast: {
      fullMonthSoci: 661,
      fullMonthMargin: -2584,
      ciSociLow: 634,
      ciSociHigh: 677,
      ciMarginLow: -4600,
      ciMarginHigh: -1100
    }
  }
};

export function getCurrentFingerprint(data: WorkbookData) {
  const mediaDates = (data.daily || []).map(r => r.date).filter(Boolean).sort();
  const salesDates = (data.salesDetail || []).map(r => r.date || (r as any).order_date || (r as any).data).filter(Boolean).sort();
  const workbook = data as any;
  const callCenterData = data.callCenter || workbook.callcenter || [];
  const callDates = callCenterData.map((r: any) => r.date).filter(Boolean).sort();
  const months = (data.monthly || []).map(r => r.month_key).filter(Boolean).sort();

  return {
    mediaMaxDate: mediaDates.length ? mediaDates[mediaDates.length - 1] : null,
    salesMaxDate: salesDates.length ? salesDates[salesDates.length - 1] : null,
    callMaxDate: callDates.length ? callDates[callDates.length - 1] : null,
    financeMaxMonth: months.length ? months[months.length - 1] : null
  };
}

export function isCurrentLockedSnapshot(fp: any, cutoff: string) {
  return (
    cutoff === "2026-02" &&
    fp.mediaMaxDate === "2026-04-20" &&
    fp.salesMaxDate === "2026-03-23" &&
    fp.callMaxDate === "2026-02-28" &&
    fp.financeMaxMonth === "2026-04"
  );
}

export function piecewiseResponse(budget: number, anchors: any) {
  const pts = [
    { budget: 0, soci: 0 },
    { budget: anchors.A.budget, soci: anchors.A.soci },
    { budget: anchors.B.budget, soci: anchors.B.soci },
    { budget: anchors.C.budget, soci: anchors.C.soci }
  ];

  if (budget <= pts[1].budget) return lerp(pts[0], pts[1], budget);
  if (budget <= pts[2].budget) return lerp(pts[1], pts[2], budget);
  if (budget <= pts[3].budget) return lerp(pts[2], pts[3], budget);

  const lastSlope =
    (pts[3].soci - pts[2].soci) /
    Math.max(pts[3].budget - pts[2].budget, 1);

  const penalizedSlope = lastSlope * 0.55;
  return pts[3].soci + penalizedSlope * (budget - pts[3].budget);
}

export function buildMMMModelData(weeklyRows: WeeklyMaster[], cutoff: string): MMMModelRow[] {
  return weeklyRows.map(r => {
    const start = r.week_start;
    const training = start <= cutoff ? 1 : 0;
    const holdout = start > cutoff && start <= "2026-03-31" ? 1 : 0;
    const forecast = start > "2026-03-31" ? 1 : 0;

    return {
      week_start: start,
      week_end: r.week_end,
      month_key: r.month_key,
      training_flag: training,
      holdout_flag: holdout,
      forecast_flag: forecast,
      spend_digital: num(r.media_spend_digital),
      spend_ctc: num(r.media_spend_ctc),
      spend_total: num(r.media_spend_total),
      clicks_digital: num(r.media_clicks_digital),
      clicks_ctc: num(r.media_clicks_ctc),
      impressions_digital: num(r.media_impressions_digital),
      impressions_ctc: num(r.media_impressions_ctc),
      soci_digital: num(r.sales_soci_digital),
      soci_ctc: num(r.sales_soci_ctc),
      soci_total: num(r.sales_soci_total),
      cpc_digital: safeDiv(num(r.media_spend_digital), num(r.media_clicks_digital)),
      cpc_ctc: safeDiv(num(r.media_spend_ctc), num(r.media_clicks_ctc)),
      ctr_digital: safeDiv(num(r.media_clicks_digital), num(r.media_impressions_digital)),
      ctr_ctc: safeDiv(num(r.media_clicks_ctc), num(r.media_impressions_ctc)),
      cvr_digital: safeDiv(num(r.sales_soci_digital), num(r.media_clicks_digital)),
      cvr_ctc: safeDiv(num(r.sales_soci_ctc), num(r.media_clicks_ctc)),
      call_chiamate_ctc: num(r.call_chiamate_ctc),
      call_chiamate_cart_rec: num(r.call_chiamate_cart_rec),
      red_ctc: num(r.red_ctc),
      red_cart_rec: num(r.red_cart_rec)
    };
  });
}

function lerp(p1: any, p2: any, x: number) {
  if (p2.budget === p1.budget) return p2.soci;
  const t = (x - p1.budget) / (p2.budget - p1.budget);
  return p1.soci + (p2.soci - p1.soci) * t;
}

export function calcScenarioRow(monthKey: string, scenarioKey: "A" | "B" | "C", source: typeof MMM_LOCKED_SOURCE) {
  const a = source.anchors[monthKey];
  if (!a) return null;
  const d = a.digital[scenarioKey];
  const c = a.ctc[scenarioKey];
  const t = a.totale[scenarioKey];
  const payout = DEFAULT_PAYOUT;
  const fatturato = t.soci * payout;
  const margine = fatturato - t.budget;

  return {
    scenario:
      scenarioKey === "A" ? "A - Massimo margine" :
      scenarioKey === "B" ? "B - Break-even" :
      "C - -10k/mese",
    month_key: monthKey,
    seasonality: source.seasonality[monthKey] || 1,
    budget_digital: d.budget,
    budget_ctc: c.budget,
    budget_totale: t.budget,
    quota_digital: t.budget ? d.budget / t.budget : null,
    quota_ctc: t.budget ? c.budget / t.budget : null,
    soci_digital: d.soci,
    soci_ctc: c.soci,
    soci_totali: t.soci,
    fatturato,
    margine,
    cac_digital: d.budget / d.soci,
    cac_ctc: c.budget / c.soci,
    cac_totale: t.budget / t.soci,
    marginal_cac_digital: d.mcac,
    marginal_cac_ctc: c.mcac,
    marginal_cac_totale: t.mcac,
    marginal_roi: (DEFAULT_PAYOUT / t.mcac) - 1,
    saturation_digital:
      d.mcac <= 45 ? "bassa" :
      d.mcac <= 60 ? "media" : "alta",
    saturation_ctc:
      c.mcac <= 45 ? "bassa" :
      c.mcac <= 60 ? "media" :
      c.mcac <= 80 ? "medio-alta" :
      c.mcac <= 95 ? "alta" : "molto alta"
  };
}

export function buildLockedScenarioRows(source: typeof MMM_LOCKED_SOURCE) {
  const out: any[] = [];
  source.forecastMonths.forEach(monthKey => {
    const rA = calcScenarioRow(monthKey, "A", source);
    const rB = calcScenarioRow(monthKey, "B", source);
    const rC = calcScenarioRow(monthKey, "C", source);
    if (rA) out.push(rA);
    if (rB) out.push(rB);
    if (rC) out.push(rC);
  });
  return out;
}

export function buildLockedCumulativeRows(scenarioRows: any[]) {
  const scenarioLabels = ["A - Massimo margine", "B - Break-even", "C - -10k/mese"];
  return scenarioLabels.map(scenario => {
    const rows = scenarioRows.filter(r => r.scenario === scenario);
    const budgetDigital = rows.reduce((s, r) => s + r.budget_digital, 0);
    const budgetCTC = rows.reduce((s, r) => s + r.budget_ctc, 0);
    const budgetTotale = rows.reduce((s, r) => s + r.budget_totale, 0);
    const sociDigital = rows.reduce((s, r) => s + r.soci_digital, 0);
    const sociCTC = rows.reduce((s, r) => s + r.soci_ctc, 0);
    const sociTotali = rows.reduce((s, r) => s + r.soci_totali, 0);
    const fatturato = sociTotali * DEFAULT_PAYOUT;
    const margineTotale = rows.reduce((s, r) => s + r.margine, 0);

    return {
      scenario,
      budget_digital: budgetDigital,
      budget_ctc: budgetCTC,
      budget_totale: budgetTotale,
      quota_digital: budgetTotale ? budgetDigital / budgetTotale : null,
      quota_ctc: budgetTotale ? budgetCTC / budgetTotale : null,
      soci_digital: sociDigital,
      soci_ctc: sociCTC,
      soci_totali: sociTotali,
      fatturato,
      cac_totale: sociTotali ? budgetTotale / sociTotali : null,
      margine_totale: margineTotale
    };
  });
}

export function responseNegativeExponential(budget: number, alpha: number, k: number, seasonality: number = 1): number {
  return seasonality * alpha * (1 - Math.exp(-k * budget));
}

export function calibrateNegativeExponential(recentBudget: number, recentSoci: number, saturationMultiplier: number) {
  const alpha = Math.max(recentSoci * saturationMultiplier, 1);
  const ratio = 1 - recentSoci / alpha;
  const k = -Math.log(Math.max(ratio, 0.001)) / Math.max(recentBudget, 1);
  return { 
    alpha: Number.isFinite(alpha) ? alpha : 1000, 
    k: Number.isFinite(k) ? k : 0.0001 
  };
}

export function computeSeasonality(monthlyRows: MonthlyMaster[], cutoff: string): Record<number, number> {
  const rows = monthlyRows.filter(r => {
    const month = r.month_key;
    const partial = Number(r.period_partial_finance_flag || 0);
    return month <= cutoff && partial === 0 && num(r.finance_soci_total) > 0;
  });

  if (rows.length === 0) return { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 };

  const avgAll = rows.reduce((s, r) => s + num(r.finance_soci_total), 0) / rows.length;

  const byMonth: Record<number, number[]> = {};
  rows.forEach(r => {
    const d = new Date(r.month_key + "-01");
    const m = d.getMonth() + 1;
    if (!byMonth[m]) byMonth[m] = [];
    byMonth[m].push(num(r.finance_soci_total));
  });

  const out: Record<number, number> = {};
  Object.keys(byMonth).forEach(mStr => {
    const m = Number(mStr);
    const monthAvg = byMonth[m].reduce((a, b) => a + b, 0) / byMonth[m].length;
    out[m] = safeDiv(monthAvg, avgAll) || 1;
  });

  return out;
}

export interface MMMParams {
  digital: { alpha: number; k: number };
  ctc: { alpha: number; k: number };
}

export function calibrateParams(modelData: MMMModelRow[]): MMMParams {
  const train = (modelData || []).filter(r => r.training_flag === 1);
  const recent = train.length > 16 ? train.slice(-16) : train;

  if (recent.length === 0) {
    return {
      digital: { alpha: 1000, k: 0.0001 },
      ctc: { alpha: 500, k: 0.0001 }
    };
  }

  const bd = recent.reduce((s, r) => s + r.spend_digital, 0);
  const bc = recent.reduce((s, r) => s + r.spend_ctc, 0);
  const sd = recent.reduce((s, r) => s + r.soci_digital, 0);
  const sc = recent.reduce((s, r) => s + r.soci_ctc, 0);

  const validReds = recent.map(r => r.red_ctc).filter(v => v !== null) as number[];
  const avgRedCTC = validReds.length ? validReds.reduce((a, b) => a + b, 0) / validReds.length : null;
  const ctcMultiplier = avgRedCTC && avgRedCTC < 0.08 ? 1.55 : 1.75;

  return {
    digital: calibrateNegativeExponential(bd, sd, 2.35),
    ctc: calibrateNegativeExponential(bc, sc, ctcMultiplier)
  };
}

export interface SimulationResult {
  month_key: string;
  budget_digital: number;
  budget_ctc: number;
  budget_totale: number;
  quota_digital: number | null;
  quota_ctc: number | null;
  soci_digital: number;
  soci_ctc: number;
  soci_totali: number;
  payout: number;
  fatturato: number;
  margine: number;
  cac_digital: number | null;
  cac_ctc: number | null;
  cac_totale: number | null;
  marginal_cac_digital?: number | null;
  marginal_cac_ctc?: number | null;
  marginal_cac_totale?: number | null;
  marginal_roi?: number | null;
  saturation_digital?: string;
  saturation_ctc?: string;
}

export function simulateMonth(monthKey: string, budgetDigital: number, budgetCTC: number, params: MMMParams, seasonality: Record<number, number>, payout: number = DEFAULT_PAYOUT): SimulationResult {
  const m = new Date(monthKey + "-01").getMonth() + 1;
  const s = seasonality[m] || 1;

  const sociDigital = responseNegativeExponential(
    budgetDigital,
    params.digital.alpha,
    params.digital.k,
    s
  );

  const sociCTC = responseNegativeExponential(
    budgetCTC,
    params.ctc.alpha,
    params.ctc.k,
    s
  );

  const sociTotali = sociDigital + sociCTC;
  const budgetTotale = budgetDigital + budgetCTC;
  const fatturato = sociTotali * payout;
  const margine = fatturato - budgetTotale;

  return {
    month_key: monthKey,
    budget_digital: budgetDigital,
    budget_ctc: budgetCTC,
    budget_totale: budgetTotale,
    quota_digital: safeDiv(budgetDigital, budgetTotale),
    quota_ctc: safeDiv(budgetCTC, budgetTotale),
    soci_digital: sociDigital,
    soci_ctc: sociCTC,
    soci_totali: sociTotali,
    payout,
    fatturato,
    margine,
    cac_digital: safeDiv(budgetDigital, sociDigital),
    cac_ctc: safeDiv(budgetCTC, sociCTC),
    cac_totale: safeDiv(budgetTotale, sociTotali)
  };
}

export function classifySaturation(mcac: number | null): string {
  if (!mcac) return "n.d.";
  if (mcac <= 45) return "bassa";
  if (mcac <= 60) return "media";
  return "alta";
}

export function buildBudgetGrid(monthKey: string, params: MMMParams, seasonality: Record<number, number>, payout: number = DEFAULT_PAYOUT): SimulationResult[] {
  const rows: SimulationResult[] = [];

  for (let bd = 0; bd <= 70000; bd += 1000) {
    for (let bc = 0; bc <= 70000; bc += 1000) {
      rows.push(simulateMonth(monthKey, bd, bc, params, seasonality, payout));
    }
  }

  return rows.map(row => {
    const bdPlusSize = simulateMonth(monthKey, row.budget_digital + 1000, row.budget_ctc, params, seasonality, payout);
    const bcPlusSize = simulateMonth(monthKey, row.budget_digital, row.budget_ctc + 1000, params, seasonality, payout);

    const deltaSociD = bdPlusSize.soci_totali - row.soci_totali;
    const deltaSociC = bcPlusSize.soci_totali - row.soci_totali;

    const mcacD = deltaSociD > 0 ? 1000 / deltaSociD : null;
    const mcacC = deltaSociC > 0 ? 1000 / deltaSociC : null;

    const mcacTotal = mcacD !== null && mcacC !== null 
      ? Math.min(mcacD, mcacC) 
      : (mcacD ?? mcacC);

    return {
      ...row,
      marginal_cac_digital: mcacD,
      marginal_cac_ctc: mcacC,
      marginal_cac_totale: mcacTotal,
      marginal_roi: mcacTotal ? payout / mcacTotal - 1 : null,
      saturation_digital: classifySaturation(mcacD),
      saturation_ctc: classifySaturation(mcacC)
    };
  });
}

export type MMMSceanrioType = "MAX_MARGIN" | "BREAKEVEN" | "MINUS_10K";

export function optimizeScenario(gridRows: SimulationResult[], scenario: MMMSceanrioType): SimulationResult | null {
  let best: SimulationResult | null = null;

  gridRows.forEach(row => {
    if (scenario === "MAX_MARGIN") {
      if (!best || row.margine > best.margine) best = row;
    }

    if (scenario === "BREAKEVEN") {
      if (row.margine >= 0) {
        if (!best || row.soci_totali > best.soci_totali) best = row;
      }
    }

    if (scenario === "MINUS_10K") {
      const d = Math.abs(row.margine + 10000);
      if (!best || d < Math.abs((best.margine ?? 0) + 10000)) best = row;
    }
  });

  return best;
}

export function computeAprilPacing(dailyRows: DailyMaster[]): number {
  const aprilRows = dailyRows.filter(r => {
    const d = new Date(r.date);
    return d.getMonth() + 1 === 4 && d.getFullYear() < 2026;
  });

  const byYear: Record<number, DailyMaster[]> = {};
  aprilRows.forEach(r => {
    const y = new Date(r.date).getFullYear();
    if (!byYear[y]) byYear[y] = [];
    byYear[y].push(r);
  });

  const shares: number[] = [];

  Object.entries(byYear).forEach(([y, yearRows]) => {
    const total = yearRows.reduce((s, r) => s + num(r.sales_soci_total_gestionale), 0);
    const partial = yearRows
      .filter(r => new Date(r.date).getDate() <= 22)
      .reduce((s, r) => s + num(r.sales_soci_total_gestionale), 0);

    if (total > 0) shares.push(partial / total);
  });

  return (shares.length ? shares.reduce((a, b) => a + b, 0) / shares.length : 0.776);
}

export function parsePct(v: any): number | null {
  const x = num(v);
  if (x === 0) return null;
  return x > 1 ? x / 100 : x;
}

export function eligibleImpressions(impressions: number, impressionShare: number): number | null {
  if (!impressionShare || impressionShare <= 0 || impressionShare > 1) return null;
  return impressions / impressionShare;
}

export function weightedImpressionShare(rows: any[]): number | null {
  let impressions = 0;
  let eligible = 0;

  rows.forEach(r => {
    const impr = num(r.impressions || r.media_impressions_total);
    const is = parsePct(r.search_impression_share || r.search_impression_share_row || r.media_search_impression_share_total);

    if (impr > 0 && is && is > 0 && is <= 1) {
      impressions += impr;
      eligible += impr / is;
    }
  });

  return safeDiv(impressions, eligible);
}

export function weightedAverage(rows: any[], valueCol: string, weightCol: string = "impressions"): number | null {
  let nume = 0;
  let den = 0;

  rows.forEach(r => {
    const value = parsePct(r[valueCol]);
    const weight = num(r[weightCol]);

    if (value !== null && value >= 0 && value <= 1 && weight > 0) {
      nume += value * weight;
      den += weight;
    }
  });

  return safeDiv(nume, den);
}

export function nowcastApril(observedSoci: number, pacingShare: number): number {
  return Math.max(observedSoci, observedSoci / pacingShare);
}
