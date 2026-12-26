import type { Skill } from './types';

export const SKILLS: Skill[] = [
  // IT (8)
  { id: 'python', name: 'Python', category: 'IT', aliases: ['python'] },
  { id: 'sql', name: 'SQL', category: 'IT', aliases: ['sql', 'mysql', 'postgresql'] },
  { id: 'javascript', name: 'JavaScript / TypeScript', category: 'IT', aliases: ['javascript', 'typescript'] },
  { id: 'web-development', name: 'Web Development', category: 'IT', aliases: ['web development', 'html', 'css', 'react'] },
  { id: 'cloud', name: 'Cloud Computing', category: 'IT', aliases: ['cloud', 'aws', 'azure', 'google cloud'] },
  { id: 'cybersecurity', name: 'Cybersecurity', category: 'IT', aliases: ['cybersecurity', 'information security'] },
  { id: 'version-control', name: 'Version Control', category: 'IT', aliases: ['git', 'github', 'version control'] },
  { id: 'networking', name: 'Networking', category: 'IT', aliases: ['networking', 'tcp/ip'] },

  // Data (6)
  { id: 'spreadsheets', name: 'Spreadsheets', category: 'Data', aliases: ['excel', 'ms excel', 'spreadsheet', 'google sheets'] },
  { id: 'statistics', name: 'Statistics', category: 'Data', aliases: ['statistics', 'statistical analysis'] },
  { id: 'data-visualisation', name: 'Data Visualisation', category: 'Data', aliases: ['data visualisation', 'data visualization', 'power bi', 'tableau', 'dashboards'] },
  { id: 'machine-learning', name: 'Machine Learning', category: 'Data', aliases: ['machine learning'] },
  { id: 'data-cleaning', name: 'Data Cleaning', category: 'Data', aliases: ['data cleaning', 'data wrangling'] },
  { id: 'generative-ai', name: 'Generative AI', category: 'Data', aliases: ['generative ai', 'prompt engineering', 'llm'] },

  // Business (7)
  { id: 'digital-marketing', name: 'Digital Marketing', category: 'Business', aliases: ['digital marketing', 'seo', 'social media marketing'] },
  { id: 'accounting', name: 'Accounting', category: 'Business', aliases: ['accounting', 'bookkeeping'] },
  { id: 'financial-analysis', name: 'Financial Analysis', category: 'Business', aliases: ['financial analysis', 'financial modelling'] },
  { id: 'project-management', name: 'Project Management', category: 'Business', aliases: ['project management', 'scrum', 'agile'] },
  { id: 'sales', name: 'Sales', category: 'Business', aliases: ['sales', 'lead generation'] },
  { id: 'supply-chain', name: 'Supply Chain', category: 'Business', aliases: ['supply chain', 'logistics', 'procurement'] },
  { id: 'customer-service', name: 'Customer Service', category: 'Business', aliases: ['customer service', 'customer support'] },

  // Garments and textile (6)
  { id: 'industrial-engineering', name: 'Industrial Engineering', category: 'Garments and textile', aliases: ['industrial engineering', 'time and motion study', 'line balancing'] },
  { id: 'quality-control', name: 'Quality Control', category: 'Garments and textile', aliases: ['quality control', 'quality assurance', 'inspection'] },
  { id: 'merchandising', name: 'Merchandising', category: 'Garments and textile', aliases: ['merchandising'] },
  { id: 'pattern-cad', name: 'Pattern & CAD', category: 'Garments and textile', aliases: ['pattern making', 'cad', 'autocad'] },
  { id: 'lean', name: 'Lean Manufacturing', category: 'Garments and textile', aliases: ['lean manufacturing', 'kaizen', '5s'] },
  { id: 'compliance', name: 'Compliance & Safety', category: 'Garments and textile', aliases: ['compliance', 'social audit', 'workplace safety'] },

  // Climate and environment (5)
  { id: 'gis', name: 'GIS', category: 'Climate and environment', aliases: ['gis', 'qgis', 'arcgis'] },
  { id: 'environmental-assessment', name: 'Environmental Assessment', category: 'Climate and environment', aliases: ['environmental impact assessment', 'environmental assessment'] },
  { id: 'esg-reporting', name: 'ESG Reporting', category: 'Climate and environment', aliases: ['esg', 'sustainability reporting'] },
  { id: 'climate-risk', name: 'Climate Risk', category: 'Climate and environment', aliases: ['climate risk', 'climate finance'] },
  { id: 'renewable-energy', name: 'Renewable Energy', category: 'Climate and environment', aliases: ['renewable energy', 'solar'] },

  // Healthcare support (3)
  { id: 'patient-care', name: 'Patient Care', category: 'Healthcare support', aliases: ['patient care'] },
  { id: 'health-records', name: 'Health Records', category: 'Healthcare support', aliases: ['health records', 'medical records'] },
  { id: 'infection-control', name: 'Infection Control', category: 'Healthcare support', aliases: ['infection control', 'infection prevention'] },

  // Workplace (5)
  { id: 'english', name: 'English', category: 'Workplace', aliases: ['english', 'english communication'] },
  { id: 'communication', name: 'Communication', category: 'Workplace', aliases: ['communication'] },
  { id: 'teamwork', name: 'Teamwork', category: 'Workplace', aliases: ['teamwork', 'collaboration'] },
  { id: 'problem-solving', name: 'Problem Solving', category: 'Workplace', aliases: ['problem solving', 'analytical thinking'] },
  { id: 'presentation', name: 'Presentation', category: 'Workplace', aliases: ['presentation'] },
];

export const SKILL_MAP: Record<string, Skill> = Object.fromEntries(
  SKILLS.map((skill) => [skill.id, skill])
);

export const VALID_SKILL_IDS = new Set<string>(SKILLS.map((s) => s.id));

export const UNTRACKED_WATCHLIST: Array<{ label: string; pattern: string }> = [
  { label: 'SAP', pattern: 'sap' },
  { label: 'blockchain', pattern: 'blockchain' },
  { label: 'Salesforce', pattern: 'salesforce' },
  { label: 'Kubernetes', pattern: 'kubernetes' },
  { label: 'Flutter', pattern: 'flutter' },
];

export function getSkillName(id: string): string {
  return SKILL_MAP[id]?.name ?? id;
}

export function getSkillById(id: string): Skill | undefined {
  return SKILL_MAP[id];
}
