import type { RevenueYearInput } from './types';

export const DEFAULT_REVENUE_MODEL: RevenueYearInput[] = [
  {
    year: 1,
    label: 'Year 1 — Dhaka pilots',
    institutions: 10,
    institutionPrice: 3000,
    employers: 20,
    employerPrice: 500,
    learners: 1000,
    learnerPrice: 10,
  },
  {
    year: 2,
    label: 'Year 2 — Bangladesh',
    institutions: 80,
    institutionPrice: 5000,
    employers: 200,
    employerPrice: 1000,
    learners: 20000,
    learnerPrice: 10,
  },
  {
    year: 3,
    label: 'Year 3 — South Asia',
    institutions: 400,
    institutionPrice: 8000,
    employers: 800,
    employerPrice: 2000,
    learners: 100000,
    learnerPrice: 12,
  },
  {
    year: 4,
    label: 'Year 4 — SE Asia, ME & Africa',
    institutions: 1400,
    institutionPrice: 12000,
    employers: 2400,
    employerPrice: 3000,
    learners: 350000,
    learnerPrice: 16,
  },
  {
    year: 5,
    label: 'Year 5 — Global',
    institutions: 4000,
    institutionPrice: 15000,
    employers: 6000,
    employerPrice: 4000,
    learners: 800000,
    learnerPrice: 20,
  },
];

export const ASSUMED_GROSS_MARGIN = 0.75;
export const TARGET_Y5_REVENUE = 100_000_000;

export interface ComputedRevenueRow {
  year: number;
  label: string;
  institutionRevenue: number;
  employerRevenue: number;
  learnerRevenue: number;
  totalRevenue: number;
  grossProfit: number;
}

export interface ComputedRevenueModel {
  rows: ComputedRevenueRow[];
  cumulativeRevenue: number;
  cumulativeGrossProfit: number;
  year5Total: number;
  reaches100M: boolean;
}

export function computeRevenueModel(
  inputs: ReadonlyArray<RevenueYearInput>,
  grossMargin = ASSUMED_GROSS_MARGIN
): ComputedRevenueModel {
  const rows: ComputedRevenueRow[] = inputs.map((item) => {
    const inst = Math.max(0, Number(item.institutions) || 0) * Math.max(0, Number(item.institutionPrice) || 0);
    const emp = Math.max(0, Number(item.employers) || 0) * Math.max(0, Number(item.employerPrice) || 0);
    const lrn = Math.max(0, Number(item.learners) || 0) * Math.max(0, Number(item.learnerPrice) || 0);
    const total = inst + emp + lrn;
    return {
      year: item.year,
      label: item.label,
      institutionRevenue: inst,
      employerRevenue: emp,
      learnerRevenue: lrn,
      totalRevenue: total,
      grossProfit: total * grossMargin,
    };
  });

  const cumulativeRevenue = rows.reduce((sum, r) => sum + r.totalRevenue, 0);
  const cumulativeGrossProfit = rows.reduce((sum, r) => sum + r.grossProfit, 0);
  const year5Total = rows.find((r) => r.year === 5)?.totalRevenue ?? (rows[rows.length - 1]?.totalRevenue ?? 0);

  return {
    rows,
    cumulativeRevenue,
    cumulativeGrossProfit,
    year5Total,
    reaches100M: year5Total >= TARGET_Y5_REVENUE,
  };
}
