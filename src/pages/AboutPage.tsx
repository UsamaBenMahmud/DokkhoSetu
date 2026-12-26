import React, { useEffect } from 'react';

export const AboutPage: React.FC = () => {
  useEffect(() => {
    document.title = 'About — DokkhoSetu';
  }, []);

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'Local / runtime address';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#0B1424]">About DokkhoSetu</h1>
        <p className="text-[#475569] prose-measure">
          How the system works, where AI is and is not used, privacy and safety practices, limitations, and design decisions.
        </p>
      </div>

      {/* Architecture diagram */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0B1424]">Architecture &amp; data flow</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
          {[
            { title: 'Browser (React + TS)', desc: 'Shared app state, client-side routing, SVG charts, and localStorage user deltas.' },
            { title: 'Pure domain module', desc: '40-skill taxonomy, deterministic seed data, demand, alignment, readiness, CSV escape, and tests.' },
            { title: 'Express server', desc: 'Static SPA serving, 20 KB body limit, security headers, rate limiting (20/min), and API validation.' },
            { title: 'Gemini API or fallback', desc: 'Server-side structured JSON calls via @google/genai, with deterministic fallbacks if unavailable.' },
          ].map((box, i) => (
            <div key={box.title} className="p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
              <p className="text-sm font-semibold text-[#0F766E] tabular-nums">{i + 1}.</p>
              <p className="font-display font-semibold text-[#0B1424] mt-0.5">{box.title}</p>
              <p className="text-[#475569] mt-1">{box.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-[#475569]">
          Data flow: employer advert text → <span className="formula-mono">POST /api/extract</span> (or fallback) → human confirmation → added to shared React state &amp; localStorage → Demand, Curriculum, and Coach recalculate deterministically without reload.
        </p>
      </section>

      {/* AI role & model */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Where AI IS used</h2>
          <ul className="list-disc list-inside text-sm text-[#475569] space-y-1">
            <li>Reading free-text job adverts and skills text to suggest taxonomy IDs.</li>
            <li>Drafting a 6-week module outline marked for academic review.</li>
            <li>Drafting an 8-week self-study plan around ranked missing skills.</li>
          </ul>
          <p className="text-sm text-[#475569] pt-2">
            Server model constant: <span className="formula-mono">gemini-helium</span> via the official <span className="formula-mono">@google/genai</span> Interactions API (<span className="formula-mono">store: false</span>).
          </p>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Where AI is NOT used</h2>
          <ul className="list-disc list-inside text-sm text-[#475569] space-y-1">
            <li>Demand shares and mention counts.</li>
            <li>Curriculum alignment percentages and ranked gaps.</li>
            <li>Learner readiness scores and tie-breaking.</li>
            <li>Graduate outcome medians, field-match rates, and revenue totals.</li>
            <li>Never used for automated ranking of individuals.</li>
          </ul>
        </div>
      </section>

      {/* Privacy & security */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3">
        <h2 className="font-display text-xl font-semibold text-[#0B1424]">Privacy, bias &amp; security</h2>
        <ul className="space-y-2 text-sm text-[#475569]">
          <li>
            <strong className="text-[#0B1424]">Data minimisation:</strong> only role requirements, skill IDs, and anonymous graduate records are used. No names, emails, or ID numbers are required.
          </li>
          <li>
            <strong className="text-[#0B1424]">Consent before real pilot data:</strong> written opt-in and clear withdrawal steps are required before any real employer or graduate records enter the system.
          </li>
          <li>
            <strong className="text-[#0B1424]">Bias risk:</strong> job advertisements can repeat unfair requirements and over-represent certain sectors or English-language phrasing.
          </li>
          <li>
            <strong className="text-[#0B1424]">Human judgement:</strong> people make all final academic and hiring decisions. There is no automated ranking of individuals.
          </li>
          <li>
            <strong className="text-[#0B1424]">Technical safeguards:</strong> API keys remain strictly on the server, bodies are limited to 20 KB, AI routes are rate-limited (~20 req/min per client) with an hourly cap, prompts treat pasted text as untrusted data, model output is validated against the 40-skill list, CSV cells starting with <span className="formula-mono">= + - @</span> are prefixed with an apostrophe, and all user/model text renders as plain text.
          </li>
        </ul>
      </section>

      {/* Decisions, limitations, build info */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0B1424]">Decisions and assumptions</h2>
        <ul className="list-disc list-inside text-sm text-[#475569] space-y-1.5">
          <li>Preserved the existing Vite + React + TypeScript + Tailwind v4 starter and added an Express server bundled to <span className="formula-mono">server.js</span> for Cloud Run.</li>
          <li>Selected <span className="formula-mono">gemini-helium</span> as the fast Flash-class model supported by the installed <span className="formula-mono">@google/genai</span> SDK using the Interactions API with <span className="formula-mono">store: false</span>.</li>
          <li>Stored only user additions, edits, and deletions in <span className="formula-mono">localStorage</span> under key <span className="formula-mono">dokkhosetu_user_deltas_v1</span> so seed data stays immutable and recoverable via Reset.</li>
          <li>Drew bar, trend, and stacked revenue charts with clean SVG and HTML/CSS with accompanying text tables for accessibility and zero extra charting dependencies.</li>
          <li>Inspired by public guidance (Nielsen Norman usability heuristics, WCAG 2.2, AWS Well-Architected principles, and NASA-style verification). No affiliation or endorsement is claimed.</li>
        </ul>

        <div className="pt-4 border-t border-[#E2E8F0] space-y-2 text-sm text-[#475569]">
          <p>
            <strong className="text-[#0B1424]">Limitations:</strong> synthetic demo data only; no shared backend or user authentication; client-side state does not sync across devices; small sample sizes cannot establish programme quality.
          </p>
          <p>
            <strong className="text-[#0B1424]">How it was built:</strong> generated from one structured master specification in Google AI Studio.
          </p>
          <p>
            <strong className="text-[#0B1424]">Current site address:</strong>{' '}
            <span className="formula-mono">{currentOrigin}</span>
          </p>
          <p>
            <strong className="text-[#0B1424]">Next three priorities:</strong> (1) recruit 2–3 Dhaka pilot programmes and consenting employers, (2) validate extraction quality on real bilingual (Bangla + English) adverts, and (3) add a shared database with institution accounts only after pilot validation.
          </p>
        </div>
      </section>
    </div>
  );
};
