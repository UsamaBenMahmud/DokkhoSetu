import { extractSkillsByAlias } from './extract';
import { getProgrammeById, getRoleById } from './seed';
import { getSkillById, getSkillName, VALID_SKILL_IDS } from './taxonomy';
import type {
  ExtractionResult,
  LearningPlanResult,
  LearningPlanWeek,
  ModuleDraftResult,
  SkillCategory,
} from './types';

export function buildFallbackExtraction(text: string, note?: string): ExtractionResult {
  const { skillIds, unrecognised } = extractSkillsByAlias(text);
  return {
    skillIds,
    unrecognised,
    source: 'fallback',
    note,
  };
}

export function buildFallbackModule(
  programmeId: string,
  skillIds: string[],
  note?: string
): ModuleDraftResult {
  const programme = getProgrammeById(programmeId);
  const cleanIds = skillIds.filter((id) => VALID_SKILL_IDS.has(id));
  const names = cleanIds.map(getSkillName);
  const primaryList = names.length > 0 ? names : ['Core Industry Skills'];
  const joined = primaryList.slice(0, 3).join(', ');
  const title = programme
    ? `Applied ${joined} for ${programme.name}`
    : `Applied ${joined} Studio`;

  const outcomes = [
    `Apply ${primaryList[0]} techniques to realistic workplace tasks aligned with employer requirements.`,
    primaryList.length > 1
      ? `Combine ${primaryList.slice(0, 2).join(' and ')} to solve a structured problem and document assumptions clearly.`
      : `Evaluate the quality and limitations of work produced using ${primaryList[0]}.`,
    `Present evidence-backed outputs clearly for academic reviewers and hiring teams.`,
  ];

  const weeks: string[] = [];
  for (let w = 1; w <= 6; w += 1) {
    const skillName = primaryList[(w - 1) % primaryList.length];
    const phase =
      w === 1
        ? 'Foundations and local workplace context'
        : w === 2
          ? 'Core tools, terminology and worked examples'
          : w === 3
            ? 'Guided lab exercise with synthetic sample data'
            : w === 4
              ? 'Combining skills on a realistic scenario'
              : w === 5
                ? 'Peer review, error checking and iteration'
                : 'Capstone deliverable and reflection';
    weeks.push(`Week ${w}: ${skillName} — ${phase}.`);
  }

  const assessment = `Practical portfolio project applying ${joined} to a Dhaka or Bangladesh workplace brief (60%), short structured reflection on limitations and data quality (20%), and a 5-minute oral walkthrough (20%). Draft for academic review before adoption.`;

  return {
    title,
    outcomes,
    weeks,
    assessment,
    source: 'fallback',
    note,
  };
}

function taskForCategory(category: SkillCategory, skillName: string, roleTitle: string): {
  task: string;
  evidence: string;
} {
  switch (category) {
    case 'IT':
      return {
        task: `Build a small working script or mini-feature using ${skillName} related to ${roleTitle} tasks, and document how to run it.`,
        evidence: `Clean code repository or annotated script demonstrating ${skillName} with a short README.`,
      };
    case 'Data':
      return {
        task: `Take a clean public or synthetic dataset and perform an analysis, sheet model, or visual summary using ${skillName}.`,
        evidence: `One-page report, spreadsheet, or dashboard screenshot explaining findings from ${skillName}.`,
      };
    case 'Business':
      return {
        task: `Draft a practical business memo, workflow plan, or mock campaign brief applying ${skillName} to a local employer scenario.`,
        evidence: `Two-page structured brief or worksheet showing decisions made with ${skillName}.`,
      };
    case 'Garments and textile':
      return {
        task: `Work through a production floor or buyer brief case study using ${skillName} and list three concrete improvement steps.`,
        evidence: `Annotated process checklist or line/quality summary sheet using ${skillName}.`,
      };
    case 'Climate and environment':
      return {
        task: `Prepare a short assessment note on a Dhaka or coastal Bangladesh site applying ${skillName} concepts.`,
        evidence: `Summary brief with key indicators, assumptions, and mitigation options for ${skillName}.`,
      };
    case 'Healthcare support':
      return {
        task: `Write a standard procedure walkthrough showing safe, privacy-conscious practice in ${skillName}.`,
        evidence: `Step-by-step protocol checklist verified against official public health guidelines.`,
      };
    case 'Workplace':
    default:
      return {
        task: `Practise ${skillName} by preparing a 5-minute summary of one technical project you completed for a non-technical reader.`,
        evidence: `Slide outline or written summary plus feedback notes from a peer or mentor.`,
      };
  }
}

export function buildFallbackPlan(
  roleId: string,
  currentSkillIds: string[],
  missingSkillIds: string[],
  note?: string
): LearningPlanResult {
  const role = getRoleById(roleId);
  const roleTitle = role?.title ?? 'your target role';
  const cleanMissing = missingSkillIds.filter((id) => VALID_SKILL_IDS.has(id));
  const cleanCurrent = currentSkillIds.filter((id) => VALID_SKILL_IDS.has(id));

  const weeks: LearningPlanWeek[] = [];

  if (cleanMissing.length === 0) {
    const portfolioSteps = [
      {
        focus: 'Portfolio audit and role mapping',
        task: `Map your existing skills (${cleanCurrent.slice(0, 4).map(getSkillName).join(', ') || 'current strengths'}) to three core tasks of a ${roleTitle}.`,
        evidence: 'One-page skills-to-role matrix with concrete project examples.',
      },
      {
        focus: 'Flagship project scoping',
        task: `Choose one realistic ${roleTitle} problem relevant to Dhaka or your target region and define scope and success checks.`,
        evidence: 'Project brief listing problem, inputs, method, and expected output.',
      },
      {
        focus: 'Build and verify flagship project',
        task: 'Complete the main analysis, build, or operational deliverable and verify edge cases.',
        evidence: 'Working project artefact with a short limitations note.',
      },
      {
        focus: 'Second compact case study',
        task: 'Create a smaller contrasting case study highlighting speed and clear documentation.',
        evidence: 'Published two-page summary or repository link.',
      },
      {
        focus: 'CV and evidence alignment',
        task: `Rewrite bullet points for ${roleTitle} applications around concrete outcomes and verifiable artefacts.`,
        evidence: 'Updated one-page CV tailored to the target role.',
      },
      {
        focus: 'Technical and scenario interview prep',
        task: 'Draft answers to six realistic workplace questions and practise explaining trade-offs clearly.',
        evidence: 'Written answer notes and timed walkthrough recording.',
      },
      {
        focus: 'Mock interview and peer critique',
        task: 'Run one 30-minute mock interview with a mentor or peer and note two weak spots to tighten.',
        evidence: 'Feedback sheet with revised responses.',
      },
      {
        focus: 'Final polish and application readiness',
        task: 'Review all links, accessibility, and spelling, then shortlist roles matching your strengths.',
        evidence: 'Shareable portfolio pack and tracker of target applications.',
      },
    ];
    portfolioSteps.forEach((step, idx) => {
      weeks.push({ week: idx + 1, ...step });
    });
    return { weeks, source: 'fallback', note };
  }

  for (let w = 1; w <= 8; w += 1) {
    if (w === 8) {
      weeks.push({
        week: 8,
        focus: 'Integration and interview readiness',
        task: `Combine your artefacts from weeks 1–7 into one short portfolio tailored for ${roleTitle} roles and practise explaining each step in plain language.`,
        evidence: 'Compiled portfolio index and 5-minute spoken walkthrough notes.',
      });
      continue;
    }

    const skillId = cleanMissing[(w - 1) % cleanMissing.length];
    const skill = getSkillById(skillId);
    const skillName = skill?.name ?? skillId;
    const category = skill?.category ?? 'Workplace';
    const { task, evidence } = taskForCategory(category, skillName, roleTitle);
    weeks.push({
      week: w,
      focus: skillName,
      task,
      evidence,
    });
  }

  return { weeks, source: 'fallback', note };
}
