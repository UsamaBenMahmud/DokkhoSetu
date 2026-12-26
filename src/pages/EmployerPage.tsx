import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { extractSkillsClient } from '../ai/client';
import { AiPrivacyNotice, AiSourceBadge } from '../components/Badge';
import { useApp } from '../data/store';
import {
  alignmentForProgramme,
  demandForSkill,
  formatScore,
} from '../domain/calculations';
import {
  getRoleById,
  PROGRAMMES,
  ROLES,
  SAMPLE_EMPLOYER_TEXT,
} from '../domain/seed';
import { getSkillName, SKILLS } from '../domain/taxonomy';
import { SECTOR_LABELS, type Region } from '../domain/types';

interface BeforeAfterSummary {
  title: string;
  employer: string;
  sectorLabel: string;
  skillDeltas: Array<{ skillId: string; name: string; before: number; after: number }>;
  programmeDeltas: Array<{ id: string; name: string; before: number | null; after: number | null }>;
}

export const EmployerPage: React.FC = () => {
  const { requirements, addRequirement, navigate } = useApp();

  useEffect(() => {
    document.title = 'Employers — DokkhoSetu';
  }, []);

  const [roleId, setRoleId] = useState<string>(ROLES[0].id);
  const [title, setTitle] = useState<string>(ROLES[0].title);
  const [employer, setEmployer] = useState<string>('Demo Dhaka Employer');
  const [city, setCity] = useState<string>('Dhaka');
  const [region, setRegion] = useState<Region>('dhaka');
  const [month, setMonth] = useState<string>('2026-12');
  const [description, setDescription] = useState<string>('');

  const [extracting, setExtracting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedSource, setExtractedSource] = useState<'gemini' | 'fallback' | null>(null);
  const [extractedNote, setExtractedNote] = useState<string | undefined>(undefined);
  const [hasExtracted, setHasExtracted] = useState<boolean>(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [unrecognised, setUnrecognised] = useState<string[]>([]);
  const [extraSkillId, setExtraSkillId] = useState<string>(SKILLS[0].id);

  const [beforeAfter, setBeforeAfter] = useState<BeforeAfterSummary | null>(null);

  const selectedRole = getRoleById(roleId) ?? ROLES[0];

  const handleRoleChange = (nextRoleId: string) => {
    setRoleId(nextRoleId);
    const r = getRoleById(nextRoleId);
    if (r) setTitle(r.title);
  };

  const handleUseSample = () => {
    setRoleId('role-1');
    setTitle('Junior Data Analyst');
    setEmployer('Demo Employer — Sample');
    setCity('Dhaka');
    setRegion('dhaka');
    setMonth('2026-12');
    setDescription(SAMPLE_EMPLOYER_TEXT);
    setErrorMsg(null);
    setBeforeAfter(null);
  };

  const handleExtract = async () => {
    if (extracting) return;
    setErrorMsg(null);
    if (!description.trim()) {
      setErrorMsg('Paste a short job description first, or click "Use sample".');
      return;
    }
    if (description.length > 5000) {
      setErrorMsg('Description must be 5,000 characters or fewer.');
      return;
    }
    setExtracting(true);
    try {
      const result = await extractSkillsClient(description);
      setSelectedSkills(result.skillIds);
      setUnrecognised(result.unrecognised);
      setExtractedSource(result.source);
      setExtractedNote(result.note);
      setHasExtracted(true);
      setBeforeAfter(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to extract skills.');
    } finally {
      setExtracting(false);
    }
  };

  const toggleSkill = (id: string) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddExtraSkill = () => {
    if (!selectedSkills.includes(extraSkillId)) {
      setSelectedSkills((prev) => [...prev, extraSkillId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Enter a job title.');
      return;
    }
    if (!employer.trim()) {
      setErrorMsg('Enter an employer display name.');
      return;
    }
    if (!city.trim()) {
      setErrorMsg('Enter a city.');
      return;
    }
    if (!/^\d{4}-\d{2}$/.test(month)) {
      setErrorMsg('Choose a valid month in YYYY-MM format.');
      return;
    }
    if (selectedSkills.length === 0) {
      setErrorMsg('Select at least one confirmed skill before adding to demand data.');
      return;
    }

    const sector = selectedRole.sector;
    const beforeReqs = requirements;

    const newReq = addRequirement({
      roleId: selectedRole.id,
      title: title.trim(),
      employer: employer.trim(),
      city: city.trim(),
      region,
      sector,
      month,
      skillIds: Array.from(new Set(selectedSkills)),
      description: description.trim().slice(0, 5000),
    });

    const afterReqs = [newReq, ...beforeReqs];

    const skillDeltas = newReq.skillIds.map((skillId) => {
      const beforeCount = Math.round((demandForSkill(skillId, beforeReqs) ?? 0) * beforeReqs.length);
      const afterCount = Math.round((demandForSkill(skillId, afterReqs) ?? 0) * afterReqs.length);
      return {
        skillId,
        name: getSkillName(skillId),
        before: beforeCount,
        after: afterCount,
      };
    });

    const affectedProgrammes = PROGRAMMES.filter((p) => p.sectors.includes(sector));
    const programmeDeltas = affectedProgrammes.map((prog) => ({
      id: prog.id,
      name: prog.name,
      before: alignmentForProgramme(prog, beforeReqs).score,
      after: alignmentForProgramme(prog, afterReqs).score,
    }));

    setBeforeAfter({
      title: newReq.title,
      employer: newReq.employer,
      sectorLabel: SECTOR_LABELS[sector],
      skillDeltas,
      programmeDeltas,
    });
    setHasExtracted(false);
    setDescription('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#0B1424]">Employer intake</h1>
        <p className="text-[#475569] prose-measure">
          State role requirements once, confirm the extracted skills, and add them to live demand data in this browser.
        </p>
      </div>

      {beforeAfter && (
        <section
          aria-live="polite"
          className="bg-white border-2 border-[#0F766E] rounded-[12px] p-6 space-y-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0B1424]">
                Added &ldquo;{beforeAfter.title}&rdquo; to demand data
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                One advert moves overall percentages only slightly. Additions are stored only in this browser and are not shared.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-[#0B1424] mb-2">
                Skill demand count (before → after)
              </h3>
              <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-[10px]">
                {beforeAfter.skillDeltas.map((sd) => (
                  <li key={sd.skillId} className="px-4 py-2.5 flex justify-between gap-2 text-sm">
                    <span className="text-[#0B1424] font-medium">{sd.name}</span>
                    <span className="tabular-nums text-[#0F766E] font-semibold">
                      {sd.before} → {sd.after}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#0B1424] mb-2">
                Programme alignment in {beforeAfter.sectorLabel} (before → after)
              </h3>
              <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-[10px]">
                {beforeAfter.programmeDeltas.map((pd) => (
                  <li key={pd.id} className="px-4 py-2.5 flex justify-between gap-2 text-sm">
                    <span className="text-[#0B1424] font-medium">{pd.name}</span>
                    <span className="tabular-nums text-[#0B1424]">
                      {formatScore(pd.before)} → <strong>{formatScore(pd.after)}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/demand')}
              className="min-h-[44px] px-4 py-2 rounded-[12px] bg-[#0F766E] text-white text-sm font-medium hover:bg-[#0D5E57] inline-flex items-center gap-2 cursor-pointer"
            >
              See updated Demand
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/curriculum')}
              className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium hover:bg-[#F8FAFC] cursor-pointer"
            >
              Inspect Curriculum gaps
            </button>
            <button
              type="button"
              onClick={() => navigate('/coach')}
              className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium hover:bg-[#F8FAFC] cursor-pointer"
            >
              Open Learner Coach
            </button>
          </div>
        </section>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Requirement details</h2>
          <button
            type="button"
            onClick={handleUseSample}
            className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] text-[#0B1424] text-sm font-medium hover:bg-[#E2E8F0] transition-colors cursor-pointer"
          >
            Use sample
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="emp-role" className="block text-sm font-medium text-[#0B1424] mb-1.5">
              Role
            </label>
            <select
              id="emp-role"
              value={roleId}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            >
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
            <p className="text-sm text-[#475569] mt-1">
              Sector follows role: <strong className="text-[#0B1424]">{SECTOR_LABELS[selectedRole.sector]}</strong>
            </p>
          </div>

          <div>
            <label htmlFor="emp-title" className="block text-sm font-medium text-[#0B1424] mb-1.5">
              Job title
            </label>
            <input
              id="emp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            />
          </div>

          <div>
            <label htmlFor="emp-name" className="block text-sm font-medium text-[#0B1424] mb-1.5">
              Employer display name
            </label>
            <input
              id="emp-name"
              type="text"
              value={employer}
              onChange={(e) => setEmployer(e.target.value)}
              maxLength={120}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            />
          </div>

          <div>
            <label htmlFor="emp-city" className="block text-sm font-medium text-[#0B1424] mb-1.5">
              City
            </label>
            <input
              id="emp-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              maxLength={80}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            />
          </div>

          <div>
            <label htmlFor="emp-region" className="block text-sm font-medium text-[#0B1424] mb-1.5">
              Region
            </label>
            <select
              id="emp-region"
              value={region}
              onChange={(e) => setRegion(e.target.value as Region)}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            >
              <option value="dhaka">Dhaka</option>
              <option value="bangladesh">Rest of Bangladesh</option>
              <option value="international">International</option>
            </select>
          </div>

          <div>
            <label htmlFor="emp-month" className="block text-sm font-medium text-[#0B1424] mb-1.5">
              Month (YYYY-MM)
            </label>
            <input
              id="emp-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label htmlFor="emp-desc" className="text-sm font-medium text-[#0B1424]">
              Job description (free text)
            </label>
            <span className="text-sm text-[#475569] tabular-nums">
              {description.length} / 5,000 characters
            </span>
          </div>
          <textarea
            id="emp-desc"
            rows={5}
            maxLength={5000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Paste a role description describing tools, methods, and workplace skills..."
            className="w-full px-3 py-2.5 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] leading-relaxed"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={extracting}
              onClick={handleExtract}
              className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0F766E] text-white font-medium hover:bg-[#0D5E57] disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {extracting ? 'Extracting skills...' : 'Extract skills'}
            </button>
            <span className="text-sm text-[#475569]">
              Review extracted skills before adding them to demand data.
            </span>
          </div>
          <AiPrivacyNotice />
        </div>

        {errorMsg && (
          <div role="alert" className="p-4 rounded-[10px] border border-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D] text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {hasExtracted && (
          <div className="border-t border-[#E2E8F0] pt-6 space-y-5" aria-live="polite">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-xl font-semibold text-[#0B1424]">
                Confirm extracted skills ({selectedSkills.length})
              </h2>
              {extractedSource && <AiSourceBadge source={extractedSource} />}
            </div>
            {extractedNote && (
              <p className="text-sm text-[#475569]">{extractedNote}</p>
            )}

            {selectedSkills.length === 0 ? (
              <p className="text-sm text-[#475569]">
                No taxonomy skills were detected in this text. You can add skills manually below or try another description.
              </p>
            ) : (
              <fieldset>
                <legend className="text-sm font-medium text-[#0B1424] mb-2">
                  Tick the skills to count for this requirement:
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {selectedSkills.map((skillId) => (
                    <label
                      key={skillId}
                      className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSkills.includes(skillId)}
                        onChange={() => toggleSkill(skillId)}
                        className="w-4 h-4 accent-[#0F766E]"
                      />
                      <span className="text-sm font-medium text-[#0B1424]">
                        {getSkillName(skillId)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full sm:w-72">
                <label htmlFor="add-taxonomy-skill" className="block text-sm font-medium text-[#0B1424] mb-1">
                  Add any taxonomy skill
                </label>
                <select
                  id="add-taxonomy-skill"
                  value={extraSkillId}
                  onChange={(e) => setExtraSkillId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
                >
                  {SKILLS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleAddExtraSkill}
                className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium hover:bg-[#F8FAFC] cursor-pointer"
              >
                Add skill
              </button>
            </div>

            {unrecognised.length > 0 && (
              <div className="p-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
                <p className="text-sm font-semibold text-[#0B1424] mb-1">
                  Unrecognised terms (not in our 40-skill taxonomy yet)
                </p>
                <p className="text-sm text-[#475569]">
                  {unrecognised.join(', ')}
                </p>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="min-h-[48px] px-6 py-3 rounded-[12px] bg-[#0B1424] text-white font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer"
              >
                Add to demand data
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasExtracted(false);
                  setSelectedSkills([]);
                  setUnrecognised([]);
                }}
                className="min-h-[48px] px-4 py-2 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] font-medium hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
