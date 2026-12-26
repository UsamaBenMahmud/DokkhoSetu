import React from 'react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../data/store';

const DEMO_STEPS = [
  {
    route: '/employer',
    title: 'Step 1 of 6: Add an employer requirement',
    detail: 'Click "Use sample", run "Extract skills", review detected skills, and click "Add to demand data".',
  },
  {
    route: '/demand',
    title: 'Step 2 of 6: See demand counts update',
    detail: 'Filter by Dhaka or Data and confirm SQL, Spreadsheets, and Python counts include your new advert.',
  },
  {
    route: '/curriculum',
    title: 'Step 3 of 6: Inspect curriculum gaps',
    detail: 'Pick BSc Computer Science to view updated alignment, test a what-if module, and draft a syllabus.',
  },
  {
    route: '/coach',
    title: 'Step 4 of 6: Build a learner plan',
    detail: 'Choose Junior Data Analyst, tick or extract skills, and build a personalised 8-week plan.',
  },
  {
    route: '/outcomes',
    title: 'Step 5 of 6: Track graduate outcomes',
    detail: 'Filter anonymous records, inspect median months and field-match rate, or export formula-safe CSV.',
  },
  {
    route: '/launch',
    title: 'Step 6 of 6: Review pilot plan & assumptions',
    detail: 'Explore the 90-day Dhaka pilot design and editable 5-year revenue assumptions.',
  },
];

export const DemoGuide: React.FC = () => {
  const { demoGuideOpen, demoGuideStep, closeDemoGuide, setDemoGuideStep, navigate } = useApp();

  if (!demoGuideOpen) return null;

  const step = DEMO_STEPS[demoGuideStep] ?? DEMO_STEPS[0];
  const isFirst = demoGuideStep === 0;
  const isLast = demoGuideStep === DEMO_STEPS.length - 1;

  const goToStep = (nextIndex: number) => {
    setDemoGuideStep(nextIndex);
    navigate(DEMO_STEPS[nextIndex].route);
  };

  return (
    <aside
      aria-label="90-second guided demo"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-40 bg-[#0B1424] text-white rounded-[12px] p-5 border border-[#334155]"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <p className="text-sm font-medium text-[#35D6C0]">{step.title}</p>
        </div>
        <button
          type="button"
          onClick={closeDemoGuide}
          aria-label="Dismiss demo guide"
          className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-[8px] text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      <p className="text-sm text-[#E2E8F0] leading-relaxed mb-4">{step.detail}</p>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => goToStep(demoGuideStep - 1)}
          disabled={isFirst}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-white/25 text-white text-sm font-medium disabled:opacity-40 hover:bg-white/10 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </button>
        <button
          type="button"
          onClick={() => navigate(step.route)}
          className="min-h-[44px] px-3 py-2 text-sm text-[#35D6C0] underline underline-offset-4 hover:text-white cursor-pointer"
        >
          Open page
        </button>
        {isLast ? (
          <button
            type="button"
            onClick={closeDemoGuide}
            className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[#35D6C0] text-[#0B1424] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Done
          </button>
        ) : (
          <button
            type="button"
            onClick={() => goToStep(demoGuideStep + 1)}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#35D6C0] text-[#0B1424] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Next
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );
};
