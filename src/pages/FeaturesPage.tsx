import React, { useEffect } from 'react';
import { useApp } from '../data/store';

interface FeatureItem {
  num: number;
  name: string;
  route: string;
  kind: 'AI with fallback' | 'Rule-based';
  steps: string[];
  result: string;
}

const FEATURES: FeatureItem[] = [
  {
    num: 1,
    name: 'Live home snapshot and 90-second guided demo',
    route: '/',
    kind: 'Rule-based',
    steps: [
      'Open Home and inspect the top 3 skills and BSc Computer Science alignment.',
      'Click "Start the 90-second demo" to step through the core loop with Next/Back.',
    ],
    result: 'A dismissible guide walks across all 6 workflow pages using live browser state.',
  },
  {
    num: 2,
    name: 'Employer requirement intake and skill extraction',
    route: '/employer',
    kind: 'AI with fallback',
    steps: [
      'Click "Use sample" or paste up to 5,000 characters of job text.',
      'Click "Extract skills", review or edit the detected checkboxes, and click "Add to demand data".',
    ],
    result: 'Skills are extracted by Gemini (or alias fallback) and a before-and-after panel shows count and alignment changes.',
  },
  {
    num: 3,
    name: 'Skill demand dashboard and monthly trend',
    route: '/demand',
    kind: 'Rule-based',
    steps: [
      'Filter by region or sector and pick a skill for the monthly trend chart.',
      'Search the paginated table and delete any user-added row if needed.',
    ],
    result: 'Bar chart, trend table, and counts recalculate immediately; deleted user rows can be undone.',
  },
  {
    num: 4,
    name: 'Curriculum gap ranking and what-if simulator',
    route: '/curriculum',
    kind: 'Rule-based',
    steps: [
      'Select any of the six demo programmes.',
      'Tick ranked gap skills in the what-if section.',
    ],
    result: 'Alignment score previews before and after with no permanent change to seed data.',
  },
  {
    num: 5,
    name: 'Module outline drafter',
    route: '/curriculum',
    kind: 'AI with fallback',
    steps: [
      'Select gap skills (or leave blank to use top 3 gaps).',
      'Click "Draft a module", then copy or download the text.',
    ],
    result: 'Produces a labelled "Draft for academic review" with title, 3 outcomes, 6 weekly topics, and 1 assessment.',
  },
  {
    num: 6,
    name: 'Learner readiness score and skill text extraction',
    route: '/coach',
    kind: 'AI with fallback',
    steps: [
      'Choose a target role and tick skills or paste up to 3,000 characters of skills text.',
      'Click "Extract my skills" to check matching taxonomy items.',
    ],
    result: 'Readiness percentage, matched skills, and ranked missing skills update instantly.',
  },
  {
    num: 7,
    name: '8-week learning plan builder',
    route: '/coach',
    kind: 'AI with fallback',
    steps: [
      'Click "Build my 8-week plan" after setting your current skills.',
      'Click "Download plan (.txt)" to save it locally.',
    ],
    result: 'Displays 8 weekly items with focus skill, practice task, and evidence to produce (or a portfolio/interview plan when nothing is missing).',
  },
  {
    num: 8,
    name: 'Graduate outcomes tracking and CSV export',
    route: '/outcomes',
    kind: 'Rule-based',
    steps: [
      'Filter by programme and year, or add/edit/delete records with validation.',
      'Click "Export CSV" to download the filtered rows.',
    ],
    result: 'Status chart, median months, and field-match rate recalculate live; CSV cells are protected against formula injection.',
  },
  {
    num: 9,
    name: 'Editable 5-year revenue model',
    route: '/launch',
    kind: 'Rule-based',
    steps: [
      'Adjust institution, employer, or learner counts and annual US$ prices.',
      'Click "Reset defaults" to restore the baseline table.',
    ],
    result: 'Stacked chart, cumulative total ($136,450,000 default), 75% gross margin, and US$100M check update instantly.',
  },
  {
    num: 10,
    name: 'Live verification suite and AI smoke check',
    route: '/testing',
    kind: 'AI with fallback',
    steps: [
      'Click "Run tests" to execute pure-function checks live in the browser.',
      'Click "Check server" or "Run live AI check".',
    ],
    result: 'Displays actual inputs, expected values, computed outputs, and real server health or extraction source.',
  },
];

export const FeaturesPage: React.FC = () => {
  const { navigate } = useApp();

  useEffect(() => {
    document.title = 'Features — DokkhoSetu';
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#0B1424]">Working features</h1>
        <p className="text-[#475569] prose-measure">
          This list claims only features implemented and working in this build. Each item is labelled as rule-based or AI with fallback.
        </p>
      </div>

      <ol className="space-y-4">
        {FEATURES.map((feat) => (
          <li
            key={feat.num}
            className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-display text-lg font-bold text-[#0F766E] tabular-nums">
                  {feat.num}.
                </span>
                <h2 className="font-display text-xl font-semibold text-[#0B1424]">
                  {feat.name}
                </h2>
              </div>
              <span
                className={`px-2.5 py-1 rounded-[8px] text-sm font-medium ${
                  feat.kind === 'AI with fallback'
                    ? 'bg-[#5B4BD6] text-white'
                    : 'bg-[#E2E8F0] text-[#0B1424]'
                }`}
              >
                {feat.kind}
              </span>
            </div>

            <ul className="list-disc list-inside text-sm text-[#475569] space-y-1">
              {feat.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-sm text-[#0B1424]">
                <strong>Expected result:</strong> {feat.result}
              </p>
              <a
                href={feat.route}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(feat.route);
                }}
                className="min-h-[44px] inline-flex items-center text-sm font-medium text-[#0F766E] underline underline-offset-4 whitespace-nowrap"
              >
                Open {feat.route}
              </a>
            </div>
          </li>
        ))}
      </ol>

      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3">
        <h2 className="font-display text-xl font-semibold text-[#0B1424]">
          What is not included in this build
        </h2>
        <ul className="list-disc list-inside text-sm text-[#475569] space-y-1.5">
          <li>User accounts, login, or role-based permissions.</li>
          <li>A shared multi-user database (browser localStorage only).</li>
          <li>Live external job feeds or scraping integrations.</li>
          <li>Third-party LMS, HRIS, or university SIS integrations.</li>
          <li>Verified pilot results, real customer logos, or measured employability outcomes.</li>
        </ul>
      </section>
    </div>
  );
};
