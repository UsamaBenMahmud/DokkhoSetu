export type SkillCategory =
  | 'IT'
  | 'Data'
  | 'Business'
  | 'Garments and textile'
  | 'Climate and environment'
  | 'Healthcare support'
  | 'Workplace';

export type Sector =
  | 'it'
  | 'data'
  | 'business'
  | 'garments'
  | 'climate'
  | 'health';

export type Region = 'dhaka' | 'bangladesh' | 'international';

export type RecordOrigin = 'seed' | 'user' | 'edited';

export type GraduateStatus =
  | 'employed'
  | 'further-study'
  | 'self-employed'
  | 'seeking';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  aliases: string[];
}

export interface Requirement {
  id: string;
  roleId: string;
  title: string;
  employer: string;
  city: string;
  region: Region;
  sector: Sector;
  month: string; // YYYY-MM
  skillIds: string[];
  origin: 'seed' | 'user';
  description?: string;
}

export interface ProgrammeModule {
  name: string;
  skillIds: string[];
}

export interface Programme {
  id: string;
  name: string;
  sectors: Sector[];
  modules: ProgrammeModule[];
}

export interface Role {
  id: string;
  title: string;
  sector: Sector;
  coreSkillIds: string[];
  optionalSkillIds: string[];
}

export interface Graduate {
  id: string;
  programmeId: string;
  year: number;
  status: GraduateStatus;
  monthsToOutcome?: number;
  fieldMatch?: boolean;
  origin: RecordOrigin;
}

export interface ExtractionResult {
  skillIds: string[];
  unrecognised: string[];
  source: 'gemini' | 'fallback';
  note?: string;
}

export interface ModuleDraftResult {
  title: string;
  outcomes: string[];
  weeks: string[];
  assessment: string;
  source: 'gemini' | 'fallback';
  note?: string;
}

export interface LearningPlanWeek {
  week: number;
  focus: string;
  task: string;
  evidence: string;
}

export interface LearningPlanResult {
  weeks: LearningPlanWeek[];
  source: 'gemini' | 'fallback';
  note?: string;
}

export interface RevenueYearInput {
  year: number;
  label: string;
  institutions: number;
  institutionPrice: number;
  employers: number;
  employerPrice: number;
  learners: number;
  learnerPrice: number;
}

export interface UserDeltaState {
  version: number;
  addedRequirements: Requirement[];
  deletedRequirementIds: string[];
  addedGraduates: Graduate[];
  editedGraduates: Record<string, Graduate>;
  deletedGraduateIds: string[];
}

export const SECTOR_LABELS: Record<Sector, string> = {
  it: 'IT',
  data: 'Data',
  business: 'Business',
  garments: 'Garments and textile',
  climate: 'Climate and environment',
  health: 'Healthcare support',
};

export const REGION_LABELS: Record<Region, string> = {
  dhaka: 'Dhaka',
  bangladesh: 'Rest of Bangladesh',
  international: 'International',
};

export const STATUS_LABELS: Record<GraduateStatus, string> = {
  employed: 'Employed',
  'further-study': 'Further study',
  'self-employed': 'Self-employed',
  seeking: 'Seeking work',
};
