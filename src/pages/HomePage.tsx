import React, { useEffect, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { DemoBadge } from '../components/Badge';
import { useApp } from '../data/store';
import {
  alignmentForProgramme,
  computeDemandTable,
  formatScore,
} from '../domain/calculations';
import { PROGRAMMES } from '../domain/seed';

export const HomePage: React.FC = () => {
  const { requirements, openDemoGuide, navigate } = useApp();

  useEffect(() => {
    document.title = 'DokkhoSetu — Bridge of Skills';
  }, []);

  const topSkills = useMemo(() => computeDemandTable(requirements).slice(0, 3), [requirements]);
  const featuredProgramme = PROGRAMMES[0];
  const featuredAlignment = useMemo(
    () => alignmentForProgramme(featuredProgramme, requirements),
    [featuredProgramme, requirements]
  );

  return (
    <div>
      {/* Single navy hero on Home */}
      <section className="hero-dark bg-[#0B1424] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="mb-4">
                <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] bg-[#F4BD62] text-[#0B1424] text-sm font-medium">
                  Synthetic demo data · Dhaka pilot
                </span>
              </div>
              <h1
                className="font-display font-bold text-white leading-[1.1] tracking-tight mb-3"
                style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}
              >
                See which skills employers ask for, what a programme teaches, and what to do next.
              </h1>
              <p className="font-bengali text-[#35D6C0] text-lg mb-5">
                দক্ষ সেতু — নিয়োগকর্তার চাহিদা, পাঠ্যক্রম এবং শিক্ষার্থীর প্রস্তুতির সেতুবন্ধন।
              </p>
              <p className="text-[#E2E8F0] text-lg max-w-[60ch] mb-8">
                Built for curriculum coordinators, students and graduates, and employers. Start in Dhaka, scale across Bangladesh, then expand globally.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => openDemoGuide(0)}
                  className="min-h-[48px] px-6 py-3 rounded-[12px] bg-[#35D6C0] text-[#0B1424] font-semibold text-base hover:opacity-90 transition-opacity inline-flex items-center gap-2 cursor-pointer"
                >
                  Start the 90-second demo
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/employer')}
                  className="min-h-[48px] px-5 py-3 rounded-[12px] border border-white/30 text-white font-medium text-base hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Try employer intake
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <div className="w-full bg-[#152238] border border-[#2B3B55] rounded-[12px] p-6 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-[#35D6C0] mb-1">
                    Live demo snapshot
                  </p>
                  <h2 className="font-display text-xl font-semibold text-white mb-5">
                    Computed from {requirements.length} requirements
                  </h2>

                  <div className="space-y-4 mb-6">
                    {topSkills.map((skill, idx) => (
                      <div key={skill.skillId} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="text-white font-medium">
                            {idx + 1}. {skill.name}
                          </span>
                          <span className="text-[#CBD5E1] tabular-nums">
                            {skill.percentage.toFixed(1)}% ({skill.count}/{requirements.length})
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#0B1424] rounded-[6px] overflow-hidden" aria-hidden="true">
                          <div
                            className="h-full bg-[#35D6C0] rounded-[6px]"
                            style={{ width: `${Math.min(100, skill.percentage)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-[#2B3B55]">
                  <p className="text-sm text-[#CBD5E1] mb-1">
                    {featuredProgramme.name} alignment
                  </p>
                  <p className="font-display text-3xl font-bold text-white tabular-nums">
                    {formatScore(featuredAlignment.score)}
                  </p>
                  <p className="text-sm text-[#CBD5E1] mt-1">
                    Overlap with {featuredAlignment.requirementCount} IT and data demo requirements. Updates immediately when you add an advert.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1424]">
            The problem hypothesis and our approach
          </h2>
          <DemoBadge label="Hypothesis to test in pilot" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6">
            <h3 className="font-display text-xl font-semibold text-[#0B1424] mb-3">
              Problem hypothesis
            </h3>
            <p className="text-[#475569] prose-measure">
              Curricula can fall behind changing employer requirements. Learners cannot easily see which exact skills they lack for a target role. Programmes rarely connect graduate outcomes back to course design decisions. We treat this as a working hypothesis to validate in a real pilot, without claiming unverified statistics.
            </p>
          </div>
          <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6">
            <h3 className="font-display text-xl font-semibold text-[#0B1424] mb-3">
              Our solution
            </h3>
            <p className="text-[#475569] prose-measure">
              One shared skill taxonomy connects employer job descriptions, programme modules, learner readiness plans, and graduate outcome records. AI helps read free text and draft modules or study plans. Every score and count uses a visible deterministic formula, never an LLM.
            </p>
          </div>
        </div>
      </section>

      {/* Core loop diagram */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1424] mb-2">
          How the core loop works live
        </h2>
        <p className="text-[#475569] prose-measure mb-6">
          Every change updates all pages in this browser immediately, without reloading.
        </p>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6">
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { step: '1', label: 'Employer advert', desc: 'Add free-text requirements', href: '/employer' },
              { step: '2', label: 'Skills extracted', desc: 'Gemini or alias rules', href: '/employer' },
              { step: '3', label: 'Demand changes', desc: 'Counts and trends update', href: '/demand' },
              { step: '4', label: 'Gaps shift', desc: 'Alignment recalculates', href: '/curriculum' },
              { step: '5', label: 'Learner plan', desc: '8-week study actions', href: '/coach' },
              { step: '6', label: 'Outcomes tracked', desc: 'Median months & match', href: '/outcomes' },
            ].map((item) => (
              <li key={item.step} className="flex flex-col">
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.href);
                  }}
                  className="flex-1 block p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0F766E] transition-colors"
                >
                  <span className="text-sm font-semibold text-[#0F766E] tabular-nums">
                    Step {item.step}
                  </span>
                  <p className="font-display font-semibold text-[#0B1424] mt-1">{item.label}</p>
                  <p className="text-sm text-[#475569] mt-1">{item.desc}</p>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Three user cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1424] mb-6">
          Choose your task
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Curriculum coordinator',
              desc: 'Find the most demanded skills a programme does not teach, and preview the effect of adding a module.',
              cta: 'Open Curriculum',
              href: '/curriculum',
            },
            {
              title: 'Student or graduate',
              desc: 'Compare your current skills with a target role, see ranked gaps, and generate an 8-week study plan.',
              cta: 'Open Coach',
              href: '/coach',
            },
            {
              title: 'Employer',
              desc: 'Paste role requirements once, confirm the extracted skills, and have them counted immediately.',
              cta: 'Open Employers',
              href: '/employer',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-[#0B1424] mb-2">
                  {card.title}
                </h3>
                <p className="text-[#475569] mb-6">{card.desc}</p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => navigate(card.href)}
                  className="min-h-[44px] px-4 py-2 rounded-[12px] bg-[#0F766E] text-white font-medium hover:bg-[#0D5E57] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  {card.cta}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Short FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1424] mb-6">
          Frequently asked questions
        </h2>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] divide-y divide-[#E2E8F0]">
          {[
            {
              q: 'Is this real labour market data?',
              a: 'No. Every seed record is deterministic synthetic demo data created for demonstration and testing. Real pilot data requires partner consent.',
            },
            {
              q: 'Where are my additions saved?',
              a: 'Only in your browser using localStorage. Nothing is shared with other visitors, and there are no accounts or external databases.',
            },
            {
              q: 'Does an AI model calculate alignment or readiness scores?',
              a: 'Never. All percentages, counts, gaps, and medians use transparent deterministic formulas shown next to each score. AI is used only to read free text and draft module or study-plan text.',
            },
            {
              q: 'What happens if the AI key is missing or the server is offline?',
              a: 'Every AI action automatically falls back to rule-based alias matching or structured templates and labels the output clearly as "Rule-based fallback".',
            },
          ].map((item) => (
            <div key={item.q} className="p-6">
              <h3 className="font-display text-lg font-semibold text-[#0B1424] mb-1.5">
                {item.q}
              </h3>
              <p className="text-[#475569] prose-measure">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
