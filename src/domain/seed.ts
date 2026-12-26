import type {
  Graduate,
  GraduateStatus,
  Programme,
  Region,
  Requirement,
  Role,
} from './types';

export const ROLES: Role[] = [
  {
    id: 'role-1',
    title: 'Junior Data Analyst',
    sector: 'data',
    coreSkillIds: ['sql', 'spreadsheets', 'data-visualisation'],
    optionalSkillIds: ['python', 'statistics', 'communication', 'data-cleaning'],
  },
  {
    id: 'role-2',
    title: 'Web Developer',
    sector: 'it',
    coreSkillIds: ['javascript', 'web-development', 'version-control'],
    optionalSkillIds: ['sql', 'cloud', 'teamwork', 'problem-solving'],
  },
  {
    id: 'role-3',
    title: 'IT Support Associate',
    sector: 'it',
    coreSkillIds: ['networking', 'customer-service', 'problem-solving'],
    optionalSkillIds: ['cybersecurity', 'cloud', 'english', 'communication'],
  },
  {
    id: 'role-4',
    title: 'ML Assistant',
    sector: 'data',
    coreSkillIds: ['python', 'machine-learning', 'statistics'],
    optionalSkillIds: ['generative-ai', 'data-cleaning', 'version-control', 'sql'],
  },
  {
    id: 'role-5',
    title: 'Digital Marketing Executive',
    sector: 'business',
    coreSkillIds: ['digital-marketing', 'communication', 'spreadsheets'],
    optionalSkillIds: ['data-visualisation', 'generative-ai', 'english', 'sales'],
  },
  {
    id: 'role-6',
    title: 'Accounts Officer',
    sector: 'business',
    coreSkillIds: ['accounting', 'spreadsheets', 'financial-analysis'],
    optionalSkillIds: ['communication', 'english', 'problem-solving', 'data-visualisation'],
  },
  {
    id: 'role-7',
    title: 'Supply Chain Officer',
    sector: 'business',
    coreSkillIds: ['supply-chain', 'spreadsheets', 'communication'],
    optionalSkillIds: ['project-management', 'data-visualisation', 'english', 'problem-solving'],
  },
  {
    id: 'role-8',
    title: 'Industrial Engineering Officer',
    sector: 'garments',
    coreSkillIds: ['industrial-engineering', 'lean', 'spreadsheets'],
    optionalSkillIds: ['quality-control', 'problem-solving', 'teamwork', 'data-visualisation'],
  },
  {
    id: 'role-9',
    title: 'Merchandiser',
    sector: 'garments',
    coreSkillIds: ['merchandising', 'english', 'communication'],
    optionalSkillIds: ['spreadsheets', 'supply-chain', 'quality-control', 'presentation'],
  },
  {
    id: 'role-10',
    title: 'Compliance and Quality Officer',
    sector: 'garments',
    coreSkillIds: ['compliance', 'quality-control', 'english'],
    optionalSkillIds: ['communication', 'spreadsheets', 'presentation', 'lean'],
  },
  {
    id: 'role-11',
    title: 'Sustainability Analyst',
    sector: 'climate',
    coreSkillIds: ['esg-reporting', 'environmental-assessment', 'spreadsheets'],
    optionalSkillIds: ['gis', 'climate-risk', 'statistics', 'renewable-energy'],
  },
  {
    id: 'role-12',
    title: 'Health Records Assistant',
    sector: 'health',
    coreSkillIds: ['health-records', 'patient-care', 'spreadsheets'],
    optionalSkillIds: ['infection-control', 'english', 'communication', 'teamwork'],
  },
];

export const PROGRAMMES: Programme[] = [
  {
    id: 'prog-a',
    name: 'BSc Computer Science',
    sectors: ['it', 'data'],
    modules: [
      { name: 'Programming', skillIds: ['python'] },
      { name: 'Databases', skillIds: ['sql'] },
      { name: 'Web Engineering', skillIds: ['web-development', 'javascript'] },
      { name: 'Networks', skillIds: ['networking'] },
    ],
  },
  {
    id: 'prog-b',
    name: 'BSc Mathematics and Statistics',
    sectors: ['data', 'business'],
    modules: [
      { name: 'Statistical Methods', skillIds: ['statistics'] },
      { name: 'Scientific Computing', skillIds: ['python'] },
      { name: 'Mathematical Modelling', skillIds: ['problem-solving'] },
      { name: 'Seminar', skillIds: ['presentation'] },
    ],
  },
  {
    id: 'prog-c',
    name: 'BBA',
    sectors: ['business'],
    modules: [
      { name: 'Accounting', skillIds: ['accounting'] },
      { name: 'Marketing', skillIds: ['digital-marketing', 'sales'] },
      { name: 'Finance', skillIds: ['financial-analysis'] },
      { name: 'Business Communication', skillIds: ['communication', 'english'] },
    ],
  },
  {
    id: 'prog-d',
    name: 'BSc Textile Engineering',
    sectors: ['garments'],
    modules: [
      { name: 'Production', skillIds: ['industrial-engineering'] },
      { name: 'Quality', skillIds: ['quality-control'] },
      { name: 'Apparel Design', skillIds: ['pattern-cad'] },
      { name: 'Merchandising', skillIds: ['merchandising'] },
    ],
  },
  {
    id: 'prog-e',
    name: 'BSc Environmental Science',
    sectors: ['climate'],
    modules: [
      { name: 'EIA', skillIds: ['environmental-assessment'] },
      { name: 'Spatial Analysis', skillIds: ['gis'] },
      { name: 'Climate Studies', skillIds: ['climate-risk'] },
      { name: 'Field Project', skillIds: ['teamwork'] },
    ],
  },
  {
    id: 'prog-f',
    name: 'Diploma in Health Support',
    sectors: ['health'],
    modules: [
      { name: 'Patient Care', skillIds: ['patient-care'] },
      { name: 'Infection Prevention', skillIds: ['infection-control'] },
      { name: 'Professional English', skillIds: ['english'] },
      { name: 'Records Basics', skillIds: ['health-records'] },
    ],
  },
];

const BANGLADESH_CITIES = ['Chattogram', 'Khulna', 'Jashore', 'Sylhet', 'Rajshahi'];
const INTERNATIONAL_CITIES = ['Singapore', 'Dubai', 'London', 'Toronto'];

export function generateSeedRequirements(): Requirement[] {
  const rows: Requirement[] = [];
  for (let i = 1; i <= 72; i += 1) {
    const roleIndex = (i - 1) % 12;
    const n = Math.floor((i - 1) / 12);
    const role = ROLES[roleIndex];
    const monthNumber = 7 + n; // 2026-07 .. 2026-12
    const month = `2026-${String(monthNumber).padStart(2, '0')}`;

    const opt1 = role.optionalSkillIds[n % 4];
    const opt2 = role.optionalSkillIds[(n + 1) % 4];
    const skillIds = Array.from(new Set([...role.coreSkillIds, opt1, opt2]));

    let city: string;
    let region: Region;
    if (i <= 40) {
      city = 'Dhaka';
      region = 'dhaka';
    } else if (i <= 56) {
      city = BANGLADESH_CITIES[(i - 41) % BANGLADESH_CITIES.length];
      region = 'bangladesh';
    } else {
      city = INTERNATIONAL_CITIES[(i - 57) % INTERNATIONAL_CITIES.length];
      region = 'international';
    }

    const padded = String(i).padStart(2, '0');
    rows.push({
      id: `seed-req-${padded}`,
      roleId: role.id,
      title: role.title,
      employer: `Demo Employer ${padded}`,
      city,
      region,
      sector: role.sector,
      month,
      skillIds,
      origin: 'seed',
    });
  }
  return rows;
}

const GRADUATE_STATUS_CYCLE: GraduateStatus[] = [
  'employed',
  'employed',
  'seeking',
  'employed',
  'further-study',
  'self-employed',
  'employed',
  'seeking',
];

const GRADUATE_YEARS = [2024, 2025, 2026];

export function generateSeedGraduates(): Graduate[] {
  const rows: Graduate[] = [];
  for (let i = 1; i <= 40; i += 1) {
    const programme = PROGRAMMES[(i - 1) % PROGRAMMES.length];
    const year = GRADUATE_YEARS[(i - 1) % GRADUATE_YEARS.length];
    const status = GRADUATE_STATUS_CYCLE[(i - 1) % GRADUATE_STATUS_CYCLE.length];
    const hasOutcome = status === 'employed' || status === 'self-employed';
    const record: Graduate = {
      id: `G${String(i).padStart(3, '0')}`,
      programmeId: programme.id,
      year,
      status,
      origin: 'seed',
    };
    if (hasOutcome) {
      record.monthsToOutcome = ((i * 5) % 11) + 1;
      record.fieldMatch = i % 3 !== 0;
    }
    rows.push(record);
  }
  return rows;
}

export const SEED_REQUIREMENTS: Requirement[] = generateSeedRequirements();
export const SEED_GRADUATES: Graduate[] = generateSeedGraduates();

export const SAMPLE_EMPLOYER_TEXT =
  'Junior Data Analyst in Dhaka. You will write SQL queries, prepare reports in MS Excel, build Power BI dashboards and automate tasks with Python. Clear communication and teamwork are expected. SAP and blockchain exposure is a plus.';

export function getRoleById(id: string): Role | undefined {
  return ROLES.find((role) => role.id === id);
}

export function getProgrammeById(id: string): Programme | undefined {
  return PROGRAMMES.find((programme) => programme.id === id);
}
