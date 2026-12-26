import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { draftModuleClient } from '../ai/client';
import { AiPrivacyNotice, AiSourceBadge, DemoBadge } from '../components/Badge';
import { HorizontalBarChart } from '../components/Charts';
import { ScoreMeta } from '../components/ScoreMeta';
import { useApp } from '../data/store';
import {
  alignmentForProgramme,
  formatScore,
  getProgrammeSkillIds,
} from '../domain/calculations';
import { getProgrammeById, PROGRAMMES } from '../domain/seed';
import { getSkillName } from '../domain/taxonomy';
import { SECTOR_LABELS, type ModuleDraftResult } from '../domain/types';

export const CurriculumPage: React.FC = () => {
  const { requirements } = useApp();

  useEffect(() => {
    document.title = 'Curriculum — DokkhoSetu';
  }, []);

  const [programmeId, setProgrammeId] = useState<string>(PROGRAMMES[0].id);
  const [whatIfSkills, setWhatIfSkills] = useState<string[]>([]);
  const [drafting, setDrafting] = useState<boolean>(false);
  const [draft, setDraft] = useState<ModuleDraftResult | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  const programme = getProgrammeById(programmeId) ?? PROGRAMMES[0];

  const baseAlignment = useMemo(
    () => alignmentForProgramme(programme, requirements),
    [programme, requirements]
  );

  const whatIfAlignment = useMemo(
    () => alignmentForProgramme(programme, requirements, whatIfSkills),
    [programme, requirements, whatIfSkills]
  );

  const comparison = useMemo(
    () =>
      PROGRAMMES.map((p) => {
        const res = alignmentForProgramme(p, requirements);
        return {
          id: p.id,
          name: p.name,
          score: res.score ?? 0,
          hasData: res.score !== null,
          requirementCount: res.requirementCount,
        };
      }).sort((a, b) => b.score - a.score),
    [requirements]
  );

  const handleProgrammeChange = (nextId: string) => {
    setProgrammeId(nextId);
    setWhatIfSkills([]);
    setDraft(null);
    setDraftError(null);
  };

  const toggleWhatIf = (skillId: string) => {
    setWhatIfSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  };

  const handleDraftModule = async () => {
    if (drafting) return;
    setDraftError(null);
    const chosen =
      whatIfSkills.length > 0
        ? whatIfSkills
        : baseAlignment.gapRows.slice(0, 3).map((g) => g.skillId);
    if (chosen.length === 0) {
      setDraftError('This programme already covers every demanded skill in the current demo set.');
      return;
    }
    setDrafting(true);
    try {
      const result = await draftModuleClient(programme.id, chosen);
      setDraft(result);
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Unable to draft a module right now.');
    } finally {
      setDrafting(false);
    }
  };

  const formatDraftAsText = (d: ModuleDraftResult) =>
    [
      `DRAFT FOR ACADEMIC REVIEW`,
      `Programme: ${programme.name}`,
      `Module Title: ${d.title}`,
      `Source: ${d.source === 'gemini' ? 'AI-generated (Gemini), check before use' : 'Rule-based fallback'}`,
      ``,
      `Learning outcomes:`,
      ...d.outcomes.map((o, i) => `${i + 1}. ${o}`),
      ``,
      `6-week syllabus outline:`,
      ...d.weeks.map((w) => `- ${w}`),
      ``,
      `Assessment idea:`,
      d.assessment,
    ].join('\n');

  const handleCopyDraft = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(formatDraftAsText(draft));
      setCopiedMsg('Copied draft text to clipboard.');
      setTimeout(() => setCopiedMsg(null), 3000);
    } catch {
      setCopiedMsg('Clipboard unavailable in this browser. Use Download text instead.');
    }
  };

  const handleDownloadDraft = () => {
    if (!draft) return;
    const blob = new Blob([formatDraftAsText(draft)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${programme.id}-module-draft.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deltaPoints =
    baseAlignment.score !== null && whatIfAlignment.score !== null
      ? whatIfAlignment.score - baseAlignment.score
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold text-[#0B1424]">Curriculum alignment</h1>
          <DemoBadge />
        </div>
        <p className="text-[#475569] prose-measure">
          Alignment means the share of skill demand in a programme&apos;s sectors that its modules already teach. Pick gap skills below to preview a proposed module without changing saved data.
        </p>
      </div>

      {/* Selector */}
      <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5 flex flex-wrap items-end justify-between gap-4">
        <div className="w-full sm:w-96">
          <label htmlFor="prog-select" className="block text-sm font-medium text-[#0B1424] mb-1.5">
            Programme
          </label>
          <select
            id="prog-select"
            value={programme.id}
            onChange={(e) => handleProgrammeChange(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
          >
            {PROGRAMMES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-sm text-[#475569]">
          Demand sectors:{' '}
          <strong className="text-[#0B1424]">
            {programme.sectors.map((s) => SECTOR_LABELS[s]).join(', ')}
          </strong>
        </p>
      </div>

      {/* Headline numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Current alignment</p>
          <p className="font-display text-3xl font-bold text-[#0B1424] tabular-nums mt-1">
            {formatScore(baseAlignment.score)}
          </p>
        </div>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Skills taught</p>
          <p className="font-display text-3xl font-bold text-[#0F766E] tabular-nums mt-1">
            {getProgrammeSkillIds(programme).length}
          </p>
        </div>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Ranked skill gaps</p>
          <p className="font-display text-3xl font-bold text-[#0B1424] tabular-nums mt-1">
            {baseAlignment.gapRows.length}
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6">
        <ScoreMeta
          formula="alignment = 100 × sum(demand of taught skills) / sum(demand of all demanded skills in sector)"
          requirementCount={baseAlignment.requirementCount}
        />
      </div>

      {/* What-if builder + Module draft */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0B1424]">
              What-if: propose a new module
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Tick ranked gaps to preview the alignment change. This changes nothing permanently.
            </p>
          </div>

          <div className="p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-sm text-[#475569]">Before → after</p>
              <p className="font-display text-2xl font-bold text-[#0B1424] tabular-nums">
                {formatScore(baseAlignment.score)} →{' '}
                <span className="text-[#0F766E]">{formatScore(whatIfAlignment.score)}</span>
              </p>
            </div>
            {deltaPoints !== null && (
              <p className="text-sm font-semibold text-[#0F766E] tabular-nums">
                {deltaPoints >= 0 ? '+' : ''}
                {deltaPoints.toFixed(1)} percentage points
              </p>
            )}
          </div>

          {baseAlignment.gapRows.length === 0 ? (
            <p className="text-sm text-[#475569]">
              No skill gaps remain in this programme&apos;s current demo requirement set.
            </p>
          ) : (
            <fieldset>
              <legend className="text-sm font-medium text-[#0B1424] mb-2">
                Ranked gaps (highest demand first):
              </legend>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {baseAlignment.gapRows.map((gap) => (
                  <label
                    key={gap.skillId}
                    className="min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-[10px] border border-[#E2E8F0] bg-white hover:border-[#0F766E] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={whatIfSkills.includes(gap.skillId)}
                        onChange={() => toggleWhatIf(gap.skillId)}
                        className="w-4 h-4 accent-[#0F766E]"
                      />
                      <span className="text-sm font-medium text-[#0B1424]">{gap.name}</span>
                    </span>
                    <span className="text-sm text-[#475569] tabular-nums">
                      {gap.percentage.toFixed(1)}% ({gap.count})
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div>
            <button
              type="button"
              disabled={drafting}
              onClick={handleDraftModule}
              className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0F766E] text-white font-medium hover:bg-[#0D5E57] disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {drafting ? 'Drafting module...' : 'Draft a module'}
            </button>
            <AiPrivacyNotice />
          </div>

          {draftError && (
            <div role="alert" className="p-3 rounded-[10px] border border-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D] text-sm">
              {draftError}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">
            Existing modules &amp; covered skills
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] text-left">
                  <th className="py-2 pr-4 font-semibold text-[#0B1424]">Module</th>
                  <th className="py-2 font-semibold text-[#0B1424]">Mapped skills</th>
                </tr>
              </thead>
              <tbody>
                {programme.modules.map((mod) => (
                  <tr key={mod.name} className="border-b border-[#E2E8F0]">
                    <td className="py-2.5 pr-4 font-medium text-[#0B1424]">{mod.name}</td>
                    <td className="py-2.5 text-[#475569]">
                      {mod.skillIds.map(getSkillName).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#0B1424] mb-1">
              Covered demanded skills ({baseAlignment.coveredSkillIds.length})
            </h3>
            <p className="text-sm text-[#475569]">
              {baseAlignment.coveredSkillIds.length > 0
                ? baseAlignment.coveredSkillIds.map(getSkillName).join(', ')
                : 'None in current filtered requirement set.'}
            </p>
          </div>
        </section>
      </div>

      {/* Module draft output */}
      {draft && (
        <section
          aria-live="polite"
          className="bg-white border-2 border-[#5B4BD6] rounded-[12px] p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <DemoBadge label="Draft for academic review" />
              <AiSourceBadge source={draft.source} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyDraft}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                Copy text
              </button>
              <button
                type="button"
                onClick={handleDownloadDraft}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#0B1424] text-white text-sm font-medium hover:bg-[#1E293B] cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download text
              </button>
            </div>
          </div>

          {draft.note && <p className="text-sm text-[#475569]">{draft.note}</p>}
          {copiedMsg && <p role="status" className="text-sm font-medium text-[#0F766E]">{copiedMsg}</p>}

          <h2 className="font-display text-2xl font-bold text-[#0B1424]">{draft.title}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#0B1424] mb-2">
                3 learning outcomes
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 text-[#475569]">
                {draft.outcomes.map((outcome, i) => (
                  <li key={i}>{outcome}</li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#0B1424] mb-2">
                Assessment idea
              </h3>
              <p className="text-[#475569]">{draft.assessment}</p>
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-[#0B1424] mb-2">
              6 weekly topics
            </h3>
            <ul className="space-y-1.5 text-[#475569]">
              {draft.weeks.map((week, i) => (
                <li key={i} className="p-3 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC]">
                  {week}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* All 6 programmes compared */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0B1424]">
          All six programmes compared
        </h2>
        <HorizontalBarChart
          title="Alignment score across all six demo programmes"
          maxValue={100}
          items={comparison.map((c) => ({
            label: c.name,
            value: c.score,
            displayValue: c.hasData ? `${c.score.toFixed(1)}%` : 'Not enough data',
            subLabel: `${c.requirementCount} sector requirements`,
            highlight: c.id === programme.id,
          }))}
        />
      </section>
    </div>
  );
};
