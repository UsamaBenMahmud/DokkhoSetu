import React, { useEffect, useMemo, useState } from 'react';
import { DemoBadge } from '../components/Badge';
import { RevenueStackedChart } from '../components/Charts';
import {
  ASSUMED_GROSS_MARGIN,
  computeRevenueModel,
  DEFAULT_REVENUE_MODEL,
} from '../domain/revenue';
import type { RevenueYearInput } from '../domain/types';

function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export const LaunchPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Launch Plan — DokkhoSetu';
  }, []);

  const [inputs, setInputs] = useState<RevenueYearInput[]>(
    DEFAULT_REVENUE_MODEL.map((row) => ({ ...row }))
  );

  const model = useMemo(() => computeRevenueModel(inputs, ASSUMED_GROSS_MARGIN), [inputs]);

  const updateField = (
    yearIndex: number,
    field: Exclude<keyof RevenueYearInput, 'year' | 'label'>,
    rawValue: string
  ) => {
    const parsed = Math.max(0, Number(rawValue) || 0);
    setInputs((prev) =>
      prev.map((row, idx) => (idx === yearIndex ? { ...row, [field]: parsed } : row))
    );
  };

  const handleReset = () => {
    setInputs(DEFAULT_REVENUE_MODEL.map((row) => ({ ...row })));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold text-[#0B1424]">Market readiness &amp; launch plan</h1>
          <DemoBadge label="Plan and assumptions, not proven traction" />
        </div>
        <p className="text-[#475569] prose-measure">
          Every figure on this page is a planning assumption to test through real pilots, starting in Dhaka before expanding further.
        </p>
      </div>

      {/* Beachhead & pricing */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Beachhead focus</h2>
          <p className="text-[#475569]">
            A few Dhaka programmes and local employers in the data, business, and garments sectors.
          </p>
          <p className="text-sm font-medium text-[#0B1424] bg-[#FFFBEB] border border-[#F4BD62] rounded-[10px] p-3">
            No institutions, employers, or partners are signed yet. These are proposed pilot targets.
          </p>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Proposed pricing model</h2>
          <ul className="space-y-2 text-sm text-[#475569]">
            <li>
              <strong className="text-[#0B1424]">Institution subscription:</strong> curriculum gap analytics, what-if simulator, and outcome tracking.
            </li>
            <li>
              <strong className="text-[#0B1424]">Employer subscription:</strong> structured requirement posting and skill demand insight.
            </li>
            <li>
              <strong className="text-[#0B1424]">Optional learner premium:</strong> extra coaching and extended practice feedback. The core learner view stays free.
            </li>
          </ul>
        </div>
      </section>

      {/* Go-to-market table */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0B1424]">
          Five-year expansion sequence &amp; gates
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] text-left">
                <th className="py-2.5 pr-4 font-semibold text-[#0B1424]">Phase</th>
                <th className="py-2.5 pr-4 font-semibold text-[#0B1424]">Geography</th>
                <th className="py-2.5 pr-4 font-semibold text-[#0B1424]">Channel</th>
                <th className="py-2.5 pr-4 font-semibold text-[#0B1424]">Target</th>
                <th className="py-2.5 font-semibold text-[#0B1424]">Gate before expanding</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  year: 'Year 1',
                  geo: 'Dhaka pilots',
                  channel: 'Direct coordinator and HR outreach',
                  target: '10 institutions, 20 employers, 1,000 paying learners',
                  gate: 'Documented pilot usefulness, repeat usage, and consenting data pipeline.',
                },
                {
                  year: 'Year 2',
                  geo: 'Across Bangladesh',
                  channel: 'University networks and trade associations',
                  target: '80 institutions, 200 employers, 20,000 paying learners',
                  gate: 'Positive renewal rate and repeatable onboarding across cities.',
                },
                {
                  year: 'Year 3',
                  geo: 'South Asia',
                  channel: 'Regional education partners and reseller channels',
                  target: '400 institutions, 800 employers, 100,000 paying learners',
                  gate: 'Localised taxonomies and viable partner-led sales economics.',
                },
                {
                  year: 'Year 4',
                  geo: 'SE Asia, Middle East & Africa',
                  channel: 'Channel partners and enterprise employer teams',
                  target: '1,400 institutions, 2,400 employers, 350,000 paying learners',
                  gate: 'Proven cross-border curriculum mapping and reliable support.',
                },
                {
                  year: 'Year 5',
                  geo: 'Global',
                  channel: 'Self-serve platform, institutional consortia, partners',
                  target: '4,000 institutions, 6,000 employers, 800,000 paying learners',
                  gate: 'Sustained retention, automated QA, and verified unit economics.',
                },
              ].map((row) => (
                <tr key={row.year} className="border-b border-[#E2E8F0] align-top">
                  <td className="py-3 pr-4 font-semibold text-[#0B1424] whitespace-nowrap">{row.year}</td>
                  <td className="py-3 pr-4 text-[#0B1424]">{row.geo}</td>
                  <td className="py-3 pr-4 text-[#475569]">{row.channel}</td>
                  <td className="py-3 pr-4 text-[#475569]">{row.target}</td>
                  <td className="py-3 text-[#475569]">{row.gate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Editable revenue model */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0B1424]">
              Editable 5-year revenue model (US$)
            </h2>
            <p className="text-sm text-[#475569]">
              Assumed gross margin: 75%. Adjust counts or annual prices to test sensitivity.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium hover:bg-[#F8FAFC] cursor-pointer"
          >
            Reset defaults
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
            <p className="text-sm text-[#475569]">Cumulative 5-year revenue</p>
            <p className="font-display text-2xl font-bold text-[#0B1424] tabular-nums mt-1">
              {formatUsd(model.cumulativeRevenue)}
            </p>
          </div>
          <div className="p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
            <p className="text-sm text-[#475569]">Assumed gross profit (75%)</p>
            <p className="font-display text-2xl font-bold text-[#0F766E] tabular-nums mt-1">
              {formatUsd(model.cumulativeGrossProfit)}
            </p>
          </div>
          <div className="p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
            <p className="text-sm text-[#475569]">Year 5 vs US$100M target</p>
            <p
              className={`font-display text-xl font-bold mt-1 ${
                model.reaches100M ? 'text-[#0F766E]' : 'text-[#B91C1C]'
              }`}
            >
              {model.reaches100M ? 'Reaches US$100M' : 'Below US$100M'}
            </p>
            <p className="text-sm text-[#475569] tabular-nums">
              Y5 total: {formatUsd(model.year5Total)}
            </p>
          </div>
        </div>

        <RevenueStackedChart rows={model.rows} />

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[880px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] text-left">
                <th className="py-2 pr-3 font-semibold text-[#0B1424]">Year</th>
                <th className="py-2 pr-2 font-semibold text-[#0B1424]">Institutions (# × $)</th>
                <th className="py-2 pr-2 font-semibold text-[#0B1424]">Employers (# × $)</th>
                <th className="py-2 pr-2 font-semibold text-[#0B1424]">Learners (# × $)</th>
                <th className="py-2 pr-3 font-semibold text-[#0B1424] text-right">Year total</th>
                <th className="py-2 font-semibold text-[#0B1424] text-right">Gross profit (75%)</th>
              </tr>
            </thead>
            <tbody>
              {inputs.map((inp, idx) => {
                const row = model.rows[idx];
                return (
                  <tr key={inp.year} className="border-b border-[#E2E8F0] align-middle">
                    <td className="py-3 pr-3 font-semibold text-[#0B1424] whitespace-nowrap">
                      Y{inp.year}
                    </td>
                    <td className="py-2 pr-2">
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label={`Year ${inp.year} institution count`}
                          type="number"
                          min={0}
                          value={inp.institutions}
                          onChange={(e) => updateField(idx, 'institutions', e.target.value)}
                          className="w-20 min-h-[44px] px-2 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums"
                        />
                        <span className="text-[#475569]">×</span>
                        <input
                          aria-label={`Year ${inp.year} institution annual price USD`}
                          type="number"
                          min={0}
                          value={inp.institutionPrice}
                          onChange={(e) => updateField(idx, 'institutionPrice', e.target.value)}
                          className="w-24 min-h-[44px] px-2 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums"
                        />
                      </div>
                    </td>
                    <td className="py-2 pr-2">
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label={`Year ${inp.year} employer count`}
                          type="number"
                          min={0}
                          value={inp.employers}
                          onChange={(e) => updateField(idx, 'employers', e.target.value)}
                          className="w-20 min-h-[44px] px-2 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums"
                        />
                        <span className="text-[#475569]">×</span>
                        <input
                          aria-label={`Year ${inp.year} employer annual price USD`}
                          type="number"
                          min={0}
                          value={inp.employerPrice}
                          onChange={(e) => updateField(idx, 'employerPrice', e.target.value)}
                          className="w-24 min-h-[44px] px-2 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums"
                        />
                      </div>
                    </td>
                    <td className="py-2 pr-2">
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label={`Year ${inp.year} paying learner count`}
                          type="number"
                          min={0}
                          value={inp.learners}
                          onChange={(e) => updateField(idx, 'learners', e.target.value)}
                          className="w-24 min-h-[44px] px-2 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums"
                        />
                        <span className="text-[#475569]">×</span>
                        <input
                          aria-label={`Year ${inp.year} learner annual price USD`}
                          type="number"
                          min={0}
                          value={inp.learnerPrice}
                          onChange={(e) => updateField(idx, 'learnerPrice', e.target.value)}
                          className="w-20 min-h-[44px] px-2 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums"
                        />
                      </div>
                    </td>
                    <td className="py-2 pr-3 text-right font-semibold text-[#0B1424] tabular-nums whitespace-nowrap">
                      {formatUsd(row.totalRevenue)}
                    </td>
                    <td className="py-2 text-right text-[#0F766E] font-medium tabular-nums whitespace-nowrap">
                      {formatUsd(row.grossProfit)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pilot plan & Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">
            90-day Dhaka pilot design (targets to test, not results)
          </h2>
          <ul className="space-y-2 text-sm text-[#475569]">
            <li>
              <strong className="text-[#0B1424]">Participants to recruit:</strong> 2–3 university programme coordinators, 5–10 local hiring managers, and 30–50 students or recent graduates.
            </li>
            <li>
              <strong className="text-[#0B1424]">Consent steps:</strong> written opt-in before collecting any real job descriptions or anonymised cohort records; ability to withdraw and delete data.
            </li>
            <li>
              <strong className="text-[#0B1424]">Measures:</strong> time to review a curriculum, coordinator-rated usefulness of ranked gaps, rate of manual corrections to extracted skills, and learner 8-week plan completion.
            </li>
            <li>
              <strong className="text-[#0B1424]">Stop / continue criteria:</strong> continue only if coordinators report clear time savings, extraction requires few manual fixes, and employers contribute fresh requirements repeatedly.
            </li>
          </ul>
        </section>

        <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">
            What must be true &amp; key risks
          </h2>
          <ul className="space-y-2 text-sm text-[#475569]">
            <li>
              <strong className="text-[#0B1424]">Key assumptions:</strong> multi-year institution retention, sales capacity, partner channels, taxonomy localisation, reliable data supply, and pricing acceptance.
            </li>
            <li>
              <strong className="text-[#0B1424]">Biggest risks:</strong> slow university procurement cycles, noisy or biased job ads, and reluctance to pay for learner coaching before proof of value.
            </li>
            <li>
              <strong className="text-[#0B1424]">What would change the plan:</strong> if universities adopt slower than employers, shift Year 1 revenue focus toward employer workforce analytics first.
            </li>
          </ul>
        </section>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Differentiation</h2>
          <p className="text-sm text-[#475569]">
            One connected loop from employer requirement to curriculum gap, learner plan, and graduate outcome — with transparent, inspectable formulas at every step. We make no claims about competitors.
          </p>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Running costs &amp; safeguards</h2>
          <p className="text-sm text-[#475569]">
            Main cost drivers are Cloud Run hosting, Gemini API usage, verified data collection, and onboarding support. Safeguards include per-client rate limits (20/min), an hourly global AI call cap, in-memory caching, 15-second timeouts, and deterministic rule-based fallbacks.
          </p>
        </div>
      </section>
    </div>
  );
};
