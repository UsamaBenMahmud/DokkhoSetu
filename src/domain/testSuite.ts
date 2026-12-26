import {
  alignmentForProgramme,
  computeCoverage,
  demandForSkill,
  median,
  validateGraduateInput,
} from './calculations';
import { escapeCsvCell } from './csv';
import { extractSkillsByAlias } from './extract';
import { computeRevenueModel, DEFAULT_REVENUE_MODEL } from './revenue';
import { PROGRAMMES, SAMPLE_EMPLOYER_TEXT, SEED_GRADUATES, SEED_REQUIREMENTS } from './seed';
import { SKILLS } from './taxonomy';
import type { UserDeltaState } from './types';

export interface VerificationTestCase {
  id: string;
  name: string;
  input: string;
  expected: string;
  actual: string;
  pass: boolean;
}

const FIXTURE_REQUIREMENTS = [
  { id: 'R1', skillIds: ['python', 'sql'] },
  { id: 'R2', skillIds: ['sql', 'spreadsheets'] },
  { id: 'R3', skillIds: ['sql', 'communication'] },
  { id: 'R4', skillIds: ['python'] },
];

export function parseStoredDeltaSafe(raw: string | null): {
  state: UserDeltaState;
  corruptFallback: boolean;
} {
  const empty: UserDeltaState = {
    version: 1,
    addedRequirements: [],
    deletedRequirementIds: [],
    addedGraduates: [],
    editedGraduates: {},
    deletedGraduateIds: [],
  };
  if (raw === null || raw.trim() === '') {
    return { state: empty, corruptFallback: false };
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return { state: empty, corruptFallback: true };
    }
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) {
      return { state: empty, corruptFallback: true };
    }
    if (
      !Array.isArray(obj.addedRequirements) ||
      !Array.isArray(obj.deletedRequirementIds) ||
      !Array.isArray(obj.addedGraduates) ||
      typeof obj.editedGraduates !== 'object' ||
      obj.editedGraduates === null ||
      !Array.isArray(obj.deletedGraduateIds)
    ) {
      return { state: empty, corruptFallback: true };
    }
    return {
      state: {
        version: 1,
        addedRequirements: obj.addedRequirements as UserDeltaState['addedRequirements'],
        deletedRequirementIds: obj.deletedRequirementIds as string[],
        addedGraduates: obj.addedGraduates as UserDeltaState['addedGraduates'],
        editedGraduates: obj.editedGraduates as UserDeltaState['editedGraduates'],
        deletedGraduateIds: obj.deletedGraduateIds as string[],
      },
      corruptFallback: false,
    };
  } catch {
    return { state: empty, corruptFallback: true };
  }
}

export function runDomainTestSuite(): VerificationTestCase[] {
  const results: VerificationTestCase[] = [];

  // 1. Demand fixture
  const dSql = demandForSkill('sql', FIXTURE_REQUIREMENTS);
  const dPython = demandForSkill('python', FIXTURE_REQUIREMENTS);
  results.push({
    id: 'demand-fixture',
    name: 'Demand calculation on fixture',
    input: 'R1{python,sql}, R2{sql,spreadsheets}, R3{sql,communication}, R4{python}',
    expected: 'sql=0.75, python=0.5',
    actual: `sql=${dSql}, python=${dPython}`,
    pass: dSql === 0.75 && dPython === 0.5,
  });

  // 2. Alignment teaching {sql, python}
  const c1 = computeCoverage(['sql', 'python'], FIXTURE_REQUIREMENTS);
  results.push({
    id: 'alignment-71-4',
    name: 'Alignment for {sql, python}',
    input: 'taught={sql, python}',
    expected: '71.4',
    actual: String(c1.score),
    pass: c1.score === 71.4,
  });

  // 3. Adding spreadsheets
  const c2 = computeCoverage(['sql', 'python', 'spreadsheets'], FIXTURE_REQUIREMENTS);
  results.push({
    id: 'alignment-85-7',
    name: 'Alignment after adding spreadsheets',
    input: 'taught={sql, python, spreadsheets}',
    expected: '85.7',
    actual: String(c2.score),
    pass: c2.score === 85.7,
  });

  // 4. Gap ordering tie-break by display name
  const gapNames = c1.gapRows.map((g) => g.name);
  results.push({
    id: 'gap-order',
    name: 'Gap tie-breaking by display name',
    input: 'taught={sql, python}',
    expected: 'Communication, Spreadsheets',
    actual: gapNames.join(', '),
    pass: gapNames.length === 2 && gapNames[0] === 'Communication' && gapNames[1] === 'Spreadsheets',
  });

  // 5. All four, none, empty set
  const cAll = computeCoverage(['sql', 'python', 'spreadsheets', 'communication'], FIXTURE_REQUIREMENTS);
  const cNone = computeCoverage([], FIXTURE_REQUIREMENTS);
  const cEmpty = computeCoverage(['sql'], []);
  results.push({
    id: 'alignment-edges',
    name: 'Alignment edge cases (all, none, empty set)',
    input: 'all 4 / none / [] requirements',
    expected: '100 / 0 / null',
    actual: `${cAll.score} / ${cNone.score} / ${cEmpty.score}`,
    pass: cAll.score === 100 && cNone.score === 0 && cEmpty.score === null,
  });

  // 6. Median cases
  const m1 = median([2, 4, 9]);
  const m2 = median([2, 4, 6, 10]);
  const m3 = median([]);
  results.push({
    id: 'median-cases',
    name: 'Median calculation (odd, even, empty)',
    input: '[2,4,9] / [2,4,6,10] / []',
    expected: '4 / 5 / null',
    actual: `${m1} / ${m2} / ${m3}`,
    pass: m1 === 4 && m2 === 5 && m3 === null,
  });

  // 7. Sample text extraction
  const ex = extractSkillsByAlias(SAMPLE_EMPLOYER_TEXT);
  const expectedSkills = ['communication', 'data-visualisation', 'python', 'spreadsheets', 'sql', 'teamwork'];
  const actualSkillsSorted = [...ex.skillIds].sort();
  const actualUnrecSorted = [...ex.unrecognised].map((s) => s.toLowerCase()).sort();
  const skillsMatch =
    actualSkillsSorted.length === expectedSkills.length &&
    actualSkillsSorted.every((s, idx) => s === expectedSkills[idx]);
  const unrecMatch =
    actualUnrecSorted.length === 2 &&
    actualUnrecSorted[0] === 'blockchain' &&
    actualUnrecSorted[1] === 'sap';
  results.push({
    id: 'extract-sample',
    name: 'Sample advert skill extraction',
    input: 'SAMPLE_EMPLOYER_TEXT',
    expected: `${expectedSkills.join(', ')} | unrecognised: SAP, blockchain`,
    actual: `${actualSkillsSorted.join(', ')} | unrecognised: ${ex.unrecognised.join(', ')}`,
    pass: skillsMatch && unrecMatch,
  });

  // 8. Extraction edge cases
  const exEmpty = extractSkillsByAlias('');
  const exExcellent = extractSkillsByAlias('An excellent communicator who writes excel formulas and Excel reports.');
  const exOnlyExcellent = extractSkillsByAlias('An excellent opportunity.');
  const excelCount = exExcellent.skillIds.filter((s) => s === 'spreadsheets').length;
  results.push({
    id: 'extract-edges',
    name: 'Extraction edge cases (empty, whole-word, dedupe)',
    input: '"" / "excellent" / "excel and Excel"',
    expected: '0 / no spreadsheets / spreadsheets count 1',
    actual: `${exEmpty.skillIds.length} / hasSpreadsheets=${exOnlyExcellent.skillIds.includes('spreadsheets')} / count=${excelCount}`,
    pass:
      exEmpty.skillIds.length === 0 &&
      !exOnlyExcellent.skillIds.includes('spreadsheets') &&
      excelCount === 1,
  });

  // 9. Graduate validation rejects invalid records
  const progIds = new Set(PROGRAMMES.map((p) => p.id));
  const vYear = validateGraduateInput({ programmeId: 'prog-a', year: 1999, status: 'seeking' }, progIds);
  const vMonths = validateGraduateInput(
    { programmeId: 'prog-a', year: 2025, status: 'employed', monthsToOutcome: -1 },
    progIds
  );
  const vProg = validateGraduateInput({ programmeId: 'unknown', year: 2025, status: 'seeking' }, progIds);
  results.push({
    id: 'grad-validation',
    name: 'Invalid graduate records rejected',
    input: 'year=1999 / months=-1 / programme=unknown',
    expected: 'false / false / false',
    actual: `${vYear.valid} / ${vMonths.valid} / ${vProg.valid}`,
    pass: !vYear.valid && !vMonths.valid && !vProg.valid,
  });

  // 10. CSV escaping
  const csvComma = escapeCsvCell('Dhaka, BD');
  const csvQuote = escapeCsvCell('Say "hi"');
  const csvNewline = escapeCsvCell('Line1\nLine2');
  const csvFormula = escapeCsvCell('=SUM(A1:A2)');
  const csvPlus = escapeCsvCell('+123');
  results.push({
    id: 'csv-escape',
    name: 'CSV escaping and formula protection',
    input: '"Dhaka, BD" / "Say \\"hi\\"" / "Line1\\nLine2" / "=SUM(A1:A2)" / "+123"',
    expected: '"Dhaka, BD" / "Say ""hi""" / "Line1\\nLine2" / \'=SUM(A1:A2) / \'+123',
    actual: `${csvComma} / ${csvQuote} / ${csvNewline.replace('\n', '\\n')} / ${csvFormula} / ${csvPlus}`,
    pass:
      csvComma === '"Dhaka, BD"' &&
      csvQuote === '"Say ""hi"""' &&
      csvNewline === '"Line1\nLine2"' &&
      csvFormula === "'=SUM(A1:A2)" &&
      csvPlus === "'+123",
  });

  // 11. Seed counts
  const dhakaCount = SEED_REQUIREMENTS.filter((r) => r.region === 'dhaka').length;
  results.push({
    id: 'seed-counts',
    name: 'Seed dataset exact counts',
    input: 'SKILLS / SEED_REQUIREMENTS / SEED_GRADUATES',
    expected: '40 skills, 72 requirements (40 Dhaka), 40 graduates',
    actual: `${SKILLS.length} skills, ${SEED_REQUIREMENTS.length} requirements (${dhakaCount} Dhaka), ${SEED_GRADUATES.length} graduates`,
    pass:
      SKILLS.length === 40 &&
      SEED_REQUIREMENTS.length === 72 &&
      dhakaCount === 40 &&
      SEED_GRADUATES.length === 40,
  });

  // 12. Default revenue totals
  const rev = computeRevenueModel(DEFAULT_REVENUE_MODEL);
  const totals = rev.rows.map((r) => r.totalRevenue);
  const expectedTotals = [50000, 800000, 6000000, 29600000, 100000000];
  results.push({
    id: 'revenue-defaults',
    name: 'Default revenue model totals',
    input: 'DEFAULT_REVENUE_MODEL',
    expected: '50k, 800k, 6M, 29.6M, 100M | cumulative 136,450,000',
    actual: `${totals.join(', ')} | cumulative ${rev.cumulativeRevenue.toLocaleString('en-US')}`,
    pass:
      totals.every((t, i) => t === expectedTotals[i]) &&
      rev.cumulativeRevenue === 136450000 &&
      rev.reaches100M,
  });

  // 13. Corrupt stored data falls back safely
  const corrupt = parseStoredDeltaSafe('{not valid json!!!');
  const badVer = parseStoredDeltaSafe(JSON.stringify({ version: 99 }));
  results.push({
    id: 'corrupt-storage',
    name: 'Corrupt stored data falls back safely',
    input: 'invalid JSON / wrong version',
    expected: 'corruptFallback=true, 0 addedRequirements',
    actual: `invalid=${corrupt.corruptFallback}/${corrupt.state.addedRequirements.length}, badVer=${badVer.corruptFallback}/${badVer.state.addedRequirements.length}`,
    pass:
      corrupt.corruptFallback &&
      corrupt.state.addedRequirements.length === 0 &&
      badVer.corruptFallback &&
      badVer.state.addedRequirements.length === 0,
  });

  // 14. Sanity check alignment on seed data (no NaN)
  const progA = PROGRAMMES[0];
  const seedAlign = alignmentForProgramme(progA, SEED_REQUIREMENTS);
  results.push({
    id: 'seed-alignment-finite',
    name: 'Seed alignment produces finite score',
    input: `${progA.name} against 72 seed requirements`,
    expected: 'finite score between 0 and 100',
    actual: `${seedAlign.score} (${seedAlign.requirementCount} requirements)`,
    pass: seedAlign.score !== null && Number.isFinite(seedAlign.score) && seedAlign.score >= 0 && seedAlign.score <= 100,
  });

  return results;
}
