import { getSkillName } from './taxonomy';
import type { Graduate, Programme, Requirement } from './types';

export interface SkillDemandRow {
  skillId: string;
  name: string;
  count: number;
  demand: number; // 0..1
  percentage: number; // 0..100
}

export interface CoverageResult {
  score: number | null; // 0..100 rounded to 1 decimal, or null when set is empty
  rawScore: number | null;
  requirementCount: number;
  coveredSkillIds: string[];
  gapRows: SkillDemandRow[];
  demandedSkillCount: number;
}

export interface MonthlyTrendPoint {
  month: string;
  count: number;
  total: number;
  demand: number | null;
}

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatScore(score: number | null): string {
  if (score === null || Number.isNaN(score) || !Number.isFinite(score)) {
    return 'Not enough data';
  }
  return `${score.toFixed(1)}%`;
}

export function demandForSkill(
  skillId: string,
  requirements: ReadonlyArray<Pick<Requirement, 'skillIds'>>
): number | null {
  if (requirements.length === 0) return null;
  let count = 0;
  for (const req of requirements) {
    if (req.skillIds.includes(skillId)) count += 1;
  }
  return count / requirements.length;
}

export function computeDemandTable(
  requirements: ReadonlyArray<Pick<Requirement, 'skillIds'>>
): SkillDemandRow[] {
  const total = requirements.length;
  if (total === 0) return [];

  const counts = new Map<string, number>();
  for (const req of requirements) {
    const uniqueSkills = new Set(req.skillIds);
    for (const skillId of uniqueSkills) {
      counts.set(skillId, (counts.get(skillId) ?? 0) + 1);
    }
  }

  const rows: SkillDemandRow[] = [];
  for (const [skillId, count] of counts.entries()) {
    const d = count / total;
    rows.push({
      skillId,
      name: getSkillName(skillId),
      count,
      demand: d,
      percentage: roundOneDecimal(d * 100),
    });
  }

  rows.sort((a, b) => {
    if (b.demand !== a.demand) return b.demand - a.demand;
    return a.name.localeCompare(b.name);
  });
  return rows;
}

export function getProgrammeSkillIds(programme: Programme): string[] {
  const set = new Set<string>();
  for (const mod of programme.modules) {
    for (const skillId of mod.skillIds) {
      set.add(skillId);
    }
  }
  return Array.from(set);
}

export function getRequirementsForProgramme(
  programme: Programme,
  requirements: ReadonlyArray<Requirement>
): Requirement[] {
  const sectorSet = new Set(programme.sectors);
  return requirements.filter((req) => sectorSet.has(req.sector));
}

export function computeCoverage(
  coveredSkillIdsInput: Iterable<string>,
  requirements: ReadonlyArray<Pick<Requirement, 'skillIds'>>
): CoverageResult {
  const total = requirements.length;
  if (total === 0) {
    return {
      score: null,
      rawScore: null,
      requirementCount: 0,
      coveredSkillIds: [],
      gapRows: [],
      demandedSkillCount: 0,
    };
  }

  const demandRows = computeDemandTable(requirements);
  if (demandRows.length === 0) {
    return {
      score: null,
      rawScore: null,
      requirementCount: total,
      coveredSkillIds: [],
      gapRows: [],
      demandedSkillCount: 0,
    };
  }

  const taughtSet = new Set(coveredSkillIdsInput);
  let totalDemand = 0;
  let coveredDemand = 0;
  const coveredSkillIds: string[] = [];
  const gapRows: SkillDemandRow[] = [];

  for (const row of demandRows) {
    totalDemand += row.demand;
    if (taughtSet.has(row.skillId)) {
      coveredDemand += row.demand;
      coveredSkillIds.push(row.skillId);
    } else {
      gapRows.push(row);
    }
  }

  if (totalDemand === 0) {
    return {
      score: null,
      rawScore: null,
      requirementCount: total,
      coveredSkillIds: [],
      gapRows: [],
      demandedSkillCount: 0,
    };
  }

  const rawScore = (coveredDemand / totalDemand) * 100;
  return {
    score: roundOneDecimal(rawScore),
    rawScore,
    requirementCount: total,
    coveredSkillIds,
    gapRows,
    demandedSkillCount: demandRows.length,
  };
}

export function alignmentForProgramme(
  programme: Programme,
  requirements: ReadonlyArray<Requirement>,
  extraSkillIds: Iterable<string> = []
): CoverageResult {
  const scoped = getRequirementsForProgramme(programme, requirements);
  const taught = new Set(getProgrammeSkillIds(programme));
  for (const id of extraSkillIds) {
    taught.add(id);
  }
  return computeCoverage(taught, scoped);
}

export function readinessForRole(
  learnerSkillIds: Iterable<string>,
  roleId: string,
  requirements: ReadonlyArray<Requirement>
): CoverageResult {
  const scoped = requirements.filter((req) => req.roleId === roleId);
  return computeCoverage(learnerSkillIds, scoped);
}

export function computeMonthlyTrend(
  skillId: string,
  requirements: ReadonlyArray<Requirement>,
  months: string[] = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']
): MonthlyTrendPoint[] {
  const allMonthsSet = new Set(months);
  for (const req of requirements) {
    if (req.month) allMonthsSet.add(req.month);
  }
  const sortedMonths = Array.from(allMonthsSet).sort();

  return sortedMonths.map((month) => {
    const inMonth = requirements.filter((req) => req.month === month);
    const total = inMonth.length;
    const count = inMonth.filter((req) => req.skillIds.includes(skillId)).length;
    return {
      month,
      count,
      total,
      demand: total > 0 ? count / total : null,
    };
  });
}

export function median(values: ReadonlyArray<number>): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function fieldMatchRate(
  graduates: ReadonlyArray<Pick<Graduate, 'fieldMatch'>>
): { rate: number | null; matched: number; total: number } {
  const withField = graduates.filter((g) => typeof g.fieldMatch === 'boolean');
  if (withField.length === 0) {
    return { rate: null, matched: 0, total: 0 };
  }
  const matched = withField.filter((g) => g.fieldMatch === true).length;
  return {
    rate: roundOneDecimal((matched / withField.length) * 100),
    matched,
    total: withField.length,
  };
}

export function medianMonthsToOutcome(
  graduates: ReadonlyArray<Pick<Graduate, 'monthsToOutcome'>>
): { median: number | null; total: number } {
  const values = graduates
    .map((g) => g.monthsToOutcome)
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  return {
    median: median(values),
    total: values.length,
  };
}

export interface GraduateValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateGraduateInput(
  input: Partial<Graduate>,
  validProgrammeIds: ReadonlySet<string>
): GraduateValidationResult {
  const errors: Record<string, string> = {};
  if (!input.programmeId || !validProgrammeIds.has(input.programmeId)) {
    errors.programmeId = 'Choose a valid programme from the list.';
  }
  if (
    typeof input.year !== 'number' ||
    !Number.isInteger(input.year) ||
    input.year < 2000 ||
    input.year > 2026
  ) {
    errors.year = 'Year must be a whole number between 2000 and 2026.';
  }
  const validStatuses = new Set(['employed', 'further-study', 'self-employed', 'seeking']);
  if (!input.status || !validStatuses.has(input.status)) {
    errors.status = 'Choose a valid graduate status.';
  }

  const hasOutcome = input.status === 'employed' || input.status === 'self-employed';
  if (hasOutcome) {
    if (input.monthsToOutcome !== undefined) {
      if (
        typeof input.monthsToOutcome !== 'number' ||
        !Number.isInteger(input.monthsToOutcome) ||
        input.monthsToOutcome < 0 ||
        input.monthsToOutcome > 60
      ) {
        errors.monthsToOutcome = 'Months to outcome must be a whole number between 0 and 60.';
      }
    }
  } else {
    if (input.monthsToOutcome !== undefined) {
      errors.monthsToOutcome = 'Months to outcome applies only to employed or self-employed records.';
    }
    if (input.fieldMatch !== undefined) {
      errors.fieldMatch = 'Field match applies only to employed or self-employed records.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
