import React, { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { draftPlanClient, extractSkillsClient } from '../ai/client';
import { AiPrivacyNotice, AiSourceBadge, DemoBadge } from '../components/Badge';
import { ScoreMeta } from '../components/ScoreMeta';
import { useApp } from '../data/store';
import { formatScore, readinessForRole } from '../domain/calculations';
import { getRoleById, ROLES } from '../domain/seed';
import { getSkillName, SKILLS } from '../domain/taxonomy';
import type { LearningPlanResult } from '../domain/types';

export const CoachPage: React.FC = () => {
  const { requirements } = useApp();

  useEffect(() => {
    document.title = 'Coach — DokkhoSetu';
  }, []);

  const [roleId, setRoleId] = useState<string>(ROLES[0].id);
  const [currentSkills, setCurrentSkills] = useState<string[]>(['spreadsheets']);
  const [skillsText, setSkillsText] = useState<string>('');
  const [extracting, setExtracting] = useState<boolean>(false);
  const [extractSource, setExtractSource] = useState<'gemini' | 'fallback' | null>(null);
  const [extractMessage, setExtractMessage] = useState<string | null>(null);

  const [buildingPlan, setBuildingPlan] = useState<boolean>(false);
  const [plan, setPlan] = useState<LearningPlanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const role = getRoleById(roleId) ?? ROLES[0];

  const readiness = useMemo(
    () => readinessForRole(currentSkills, role.id, requirements),
    [currentSkills, role.id, requirements]
  );

  const toggleSkill = (id: string) => {
    setCurrentSkills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExtractSkills = async () => {
    if (extracting) return;
    setErrorMsg(null);
    setExtractMessage(null);
    if (!skillsText.trim()) {
      setErrorMsg('Paste a short list of your skills or experience first.');
      return;
    }
    if (skillsText.length > 3000) {
      setErrorMsg('Skills text must be 3,000 characters or fewer.');
      return;
    }
    setExtracting(true);
    try {
      const result = await extractSkillsClient(skillsText);
      setExtractSource(result.source);
      setCurrentSkills((prev) => Array.from(new Set([...prev, ...result.skillIds])));
      setExtractMessage(
        result.skillIds.length > 0
          ? `Added ${result.skillIds.length} detected skill${result.skillIds.length === 1 ? '' : 's'} to your checklist.`
          : 'No matching taxonomy skills found in the pasted text.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to extract skills.');
    } finally {
      setExtracting(false);
    }
  };

  const handleBuildPlan = async () => {
    if (buildingPlan) return;
    setErrorMsg(null);
    setBuildingPlan(true);
    try {
      const missingIds = readiness.gapRows.map((g) => g.skillId);
      const result = await draftPlanClient(role.id, currentSkills, missingIds);
      setPlan(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to build your learning plan.');
    } finally {
      setBuildingPlan(false);
    }
  };

  const handleDownloadPlan = () => {
    if (!plan) return;
    const text = [
      `DokkhoSetu — 8-Week Learning Plan`,
      `Target role: ${role.title}`,
      `Readiness score (demo data): ${formatScore(readiness.score)}`,
      `Source: ${plan.source === 'gemini' ? 'AI-generated (Gemini), check before use' : 'Rule-based fallback'}`,
      ``,
      ...plan.weeks.map(
        (w) =>
          `Week ${w.week}: ${w.focus}\nPractice task: ${w.task}\nEvidence to produce: ${w.evidence}\n`
      ),
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dokkhosetu-8-week-plan-${role.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold text-[#0B1424]">Learner coach</h1>
          <DemoBadge />
        </div>
        <p className="text-[#475569] prose-measure">
          Readiness means the share of skill demand for your target role that matches your current skills. Tick your skills or paste text to build an 8-week plan.
        </p>
      </div>

      {/* Role selector and headline numbers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#CBD5E1] rounded-[12px] p-5 flex flex-col justify-center">
          <label htmlFor="coach-role" className="block text-sm font-medium text-[#0B1424] mb-1.5">
            Target role
          </label>
          <select
            id="coach-role"
            value={role.id}
            onChange={(e) => {
              setRoleId(e.target.value);
              setPlan(null);
            }}
            className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
          >
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
            <p className="text-sm text-[#475569]">Readiness</p>
            <p className="font-display text-3xl font-bold text-[#0B1424] tabular-nums mt-1">
              {formatScore(readiness.score)}
            </p>
          </div>
          <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
            <p className="text-sm text-[#475569]">Matched skills</p>
            <p className="font-display text-3xl font-bold text-[#0F766E] tabular-nums mt-1">
              {readiness.coveredSkillIds.length}
            </p>
          </div>
          <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
            <p className="text-sm text-[#475569]">Missing skills</p>
            <p className="font-display text-3xl font-bold text-[#0B1424] tabular-nums mt-1">
              {readiness.gapRows.length}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
        <ScoreMeta
          formula="readiness = 100 × sum(demand of your matched skills) / sum(demand of all skills for this role)"
          requirementCount={readiness.requirementCount}
        />
      </div>

      {/* Paste skills text */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">
            Option 1: Paste skills text to extract
          </h2>
          <span className="text-sm text-[#475569] tabular-nums">
            {skillsText.length} / 3,000 characters
          </span>
        </div>
        <div role="note" className="p-3.5 rounded-[10px] border border-[#F4BD62] bg-[#FFFBEB] text-[#0B1424] text-sm font-medium">
          Privacy warning: Do not include names, phone numbers, email addresses, or ID numbers.
        </div>
        <label htmlFor="coach-text" className="sr-only">
          Skills text
        </label>
        <textarea
          id="coach-text"
          rows={3}
          maxLength={3000}
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="Example: I have used SQL, Excel, and Python in university projects, and I give clear presentations."
          className="w-full px-3 py-2.5 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={extracting}
            onClick={handleExtractSkills}
            className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] font-medium hover:bg-[#F8FAFC] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {extracting ? 'Extracting...' : 'Extract my skills'}
          </button>
          {extractSource && <AiSourceBadge source={extractSource} />}
        </div>
        {extractMessage && (
          <p role="status" aria-live="polite" className="text-sm font-medium text-[#0F766E]">
            {extractMessage}
          </p>
        )}
        <AiPrivacyNotice />
      </section>

      {errorMsg && (
        <div role="alert" className="p-4 rounded-[10px] border border-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D] text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {/* Tick skills + Matched/Missing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[#0B1424]">
              Option 2: Tick your current skills ({currentSkills.length})
            </h2>
            {currentSkills.length > 0 && (
              <button
                type="button"
                onClick={() => setCurrentSkills([])}
                className="min-h-[44px] px-3 text-sm text-[#0F766E] underline underline-offset-4 cursor-pointer"
              >
                Clear ticks
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
            {SKILLS.map((skill) => (
              <label
                key={skill.id}
                className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-[10px] border border-[#E2E8F0] hover:border-[#0F766E] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={currentSkills.includes(skill.id)}
                  onChange={() => toggleSkill(skill.id)}
                  className="w-4 h-4 accent-[#0F766E]"
                />
                <span className="text-sm text-[#0B1424]">{skill.name}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0B1424] mb-2">
              Missing skills (ranked)
            </h2>
            {readiness.gapRows.length === 0 ? (
              <p className="text-sm text-[#0F766E] font-medium">
                You cover every demanded skill for {role.title} in this demo set. Building a plan creates an 8-week portfolio and interview plan.
              </p>
            ) : (
              <ol className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-[10px]">
                {readiness.gapRows.map((gap) => (
                  <li key={gap.skillId} className="px-4 py-2.5 flex justify-between gap-2 text-sm">
                    <span className="font-medium text-[#0B1424]">{gap.name}</span>
                    <span className="text-[#475569] tabular-nums">
                      {gap.percentage.toFixed(1)}% ({gap.count})
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#0B1424] mb-1">Matched skills</h3>
            <p className="text-sm text-[#475569]">
              {readiness.coveredSkillIds.length > 0
                ? readiness.coveredSkillIds.map(getSkillName).join(', ')
                : 'None matched yet.'}
            </p>
          </div>

          <button
            type="button"
            disabled={buildingPlan}
            onClick={handleBuildPlan}
            className="w-full min-h-[48px] px-5 py-3 rounded-[12px] bg-[#0F766E] text-white font-semibold hover:bg-[#0D5E57] disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {buildingPlan ? 'Building plan...' : 'Build my 8-week plan'}
          </button>
          <AiPrivacyNotice />
        </section>
      </div>

      {/* 8-week plan output */}
      {plan && (
        <section
          aria-live="polite"
          className="bg-white border-2 border-[#5B4BD6] rounded-[12px] p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl font-bold text-[#0B1424]">
                Your 8-week plan for {role.title}
              </h2>
              <AiSourceBadge source={plan.source} />
            </div>
            <button
              type="button"
              onClick={handleDownloadPlan}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#0B1424] text-white text-sm font-medium hover:bg-[#1E293B] cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download plan (.txt)
            </button>
          </div>
          {plan.note && <p className="text-sm text-[#475569]">{plan.note}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plan.weeks.map((week) => (
              <div
                key={week.week}
                className="p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5"
              >
                <p className="text-sm font-semibold text-[#0F766E] tabular-nums">
                  Week {week.week}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#0B1424]">
                  {week.focus}
                </h3>
                <p className="text-sm text-[#475569]">
                  <strong className="text-[#0B1424]">Practice:</strong> {week.task}
                </p>
                <p className="text-sm text-[#475569]">
                  <strong className="text-[#0B1424]">Evidence:</strong> {week.evidence}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
