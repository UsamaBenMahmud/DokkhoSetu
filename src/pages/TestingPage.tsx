import React, { useEffect, useState } from 'react';
import { checkServerHealth, extractSkillsClient, type HealthResponse } from '../ai/client';
import { AiSourceBadge } from '../components/Badge';
import { SAMPLE_EMPLOYER_TEXT } from '../domain/seed';
import { runDomainTestSuite, type VerificationTestCase } from '../domain/testSuite';
import type { ExtractionResult } from '../domain/types';

const EXPECTED_SAMPLE_SKILLS = [
  'python',
  'sql',
  'spreadsheets',
  'data-visualisation',
  'communication',
  'teamwork',
];

export const TestingPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Testing — DokkhoSetu';
  }, []);

  const [results, setResults] = useState<VerificationTestCase[] | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState<boolean>(false);

  const [aiCheck, setAiCheck] = useState<ExtractionResult | null>(null);
  const [checkingAi, setCheckingAi] = useState<boolean>(false);

  const handleRunTests = () => {
    setResults(runDomainTestSuite());
  };

  const handleCheckServer = async () => {
    if (checkingHealth) return;
    setCheckingHealth(true);
    setHealthError(null);
    try {
      const data = await checkServerHealth();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setHealthError(err instanceof Error ? err.message : 'Unable to reach /api/health');
    } finally {
      setCheckingHealth(false);
    }
  };

  const handleLiveAiCheck = async () => {
    if (checkingAi) return;
    setCheckingAi(true);
    try {
      const data = await extractSkillsClient(SAMPLE_EMPLOYER_TEXT);
      setAiCheck(data);
    } finally {
      setCheckingAi(false);
    }
  };

  const passedCount = results ? results.filter((r) => r.pass).length : 0;

  const matchedExpected = aiCheck
    ? EXPECTED_SAMPLE_SKILLS.filter((s) => aiCheck.skillIds.includes(s))
    : [];
  const missedExpected = aiCheck
    ? EXPECTED_SAMPLE_SKILLS.filter((s) => !aiCheck.skillIds.includes(s))
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#0B1424]">Live verification &amp; testing</h1>
        <p className="text-[#475569] prose-measure">
          Run the exact pure calculation, extraction, validation, CSV, and storage tests live in your browser. Nothing is hard-coded as passing.
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleRunTests}
          className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0F766E] text-white font-medium hover:bg-[#0D5E57] cursor-pointer"
        >
          Run tests
        </button>
        <button
          type="button"
          disabled={checkingHealth}
          onClick={handleCheckServer}
          className="min-h-[44px] px-5 py-2.5 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] font-medium hover:bg-[#F8FAFC] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {checkingHealth ? 'Checking server...' : 'Check server'}
        </button>
        <button
          type="button"
          disabled={checkingAi}
          onClick={handleLiveAiCheck}
          className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0B1424] text-white font-medium hover:bg-[#1E293B] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {checkingAi ? 'Running AI check...' : 'Run live AI check'}
        </button>
      </div>

      {/* Server health */}
      {(health || healthError) && (
        <section aria-live="polite" className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Server health (/api/health)</h2>
          {healthError ? (
            <p className="text-sm text-[#B91C1C] font-medium">{healthError}</p>
          ) : (
            <div className="text-sm text-[#475569] space-y-1">
              <p>
                Status: <strong className="text-[#0B1424]">{health?.status}</strong>
              </p>
              <p>
                Gemini API key configured on server:{' '}
                <strong className="text-[#0B1424]">{health?.aiConfigured ? 'Yes' : 'No (fallbacks active)'}</strong>
              </p>
              <p>
                Configured model constant: <span className="formula-mono">{health?.model ?? '—'}</span>
              </p>
              <p>
                Server time: <span className="formula-mono">{health?.time}</span>
              </p>
            </div>
          )}
        </section>
      )}

      {/* Live AI smoke check */}
      {aiCheck && (
        <section aria-live="polite" className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-xl font-semibold text-[#0B1424]">
              Single smoke check on sample advert
            </h2>
            <AiSourceBadge source={aiCheck.source} />
          </div>
          <p className="text-sm text-[#475569]">
            This is a single smoke check, not an accuracy score. When AI is configured on the server, the sample text is sent to Google&apos;s Gemini API.
          </p>
          {aiCheck.note && <p className="text-sm text-[#475569]">{aiCheck.note}</p>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-3.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
              <p className="font-semibold text-[#0B1424] mb-1">Matched expected ({matchedExpected.length}/{EXPECTED_SAMPLE_SKILLS.length})</p>
              <p className="text-[#0F766E]">{matchedExpected.join(', ') || 'None'}</p>
            </div>
            <div className="p-3.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
              <p className="font-semibold text-[#0B1424] mb-1">Missed expected ({missedExpected.length})</p>
              <p className="text-[#B91C1C]">{missedExpected.join(', ') || 'None'}</p>
            </div>
            <div className="p-3.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]">
              <p className="font-semibold text-[#0B1424] mb-1">Unrecognised terms</p>
              <p className="text-[#475569]">{aiCheck.unrecognised.join(', ') || 'None'}</p>
            </div>
          </div>
        </section>
      )}

      {/* Unit test table */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">Pure logic test cases</h2>
          {results && (
            <p className="text-sm font-semibold text-[#0B1424] tabular-nums" aria-live="polite">
              {passedCount} of {results.length} passed
            </p>
          )}
        </div>

        {!results ? (
          <p className="text-sm text-[#475569]">
            Click &ldquo;Run tests&rdquo; to execute {runDomainTestSuite().length} live checks against the domain module.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#CBD5E1] text-left">
                  <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Case</th>
                  <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Input</th>
                  <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Expected</th>
                  <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Actual</th>
                  <th className="py-2.5 font-semibold text-[#0B1424]">Result</th>
                </tr>
              </thead>
              <tbody>
                {results.map((tc) => (
                  <tr key={tc.id} className="border-b border-[#E2E8F0] align-top">
                    <td className="py-3 pr-3 font-medium text-[#0B1424]">{tc.name}</td>
                    <td className="py-3 pr-3 text-[#475569] formula-mono text-[13px]">{tc.input}</td>
                    <td className="py-3 pr-3 text-[#475569] formula-mono text-[13px]">{tc.expected}</td>
                    <td className="py-3 pr-3 text-[#0B1424] formula-mono text-[13px]">{tc.actual}</td>
                    <td className="py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-[8px] text-sm font-semibold ${
                          tc.pass
                            ? 'bg-[#0F766E] text-white'
                            : 'bg-[#B91C1C] text-white'
                        }`}
                      >
                        {tc.pass ? 'Pass' : 'Fail'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
