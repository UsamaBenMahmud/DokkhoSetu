import { GoogleGenAI } from '@google/genai';
import crypto from 'node:crypto';
import {
  buildFallbackExtraction,
  buildFallbackModule,
  buildFallbackPlan,
} from '../domain/fallbacks';
import { getProgrammeById, getRoleById } from '../domain/seed';
import { getSkillName, SKILLS, VALID_SKILL_IDS } from '../domain/taxonomy';
import type {
  ExtractionResult,
  LearningPlanResult,
  ModuleDraftResult,
} from '../domain/types';
import {
  EXTRACT_SYSTEM_INSTRUCTION,
  MODULE_SYSTEM_INSTRUCTION,
  PLAN_SYSTEM_INSTRUCTION,
} from './prompts';

// Single server constant for the Gemini Flash model selected from the @google/genai skill table.
export const GEMINI_MODEL = 'gemini-helium';

const REQUEST_TIMEOUT_MS = 15_000;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_ENTRIES = 100;
const HOURLY_AI_CALL_CAP = 120;

const cache = new Map<string, { expiresAt: number; value: unknown }>();
let hourlyWindowStart = Date.now();
let hourlyAiCalls = 0;

export function isAiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 0 && key !== 'MY_GEMINI_API_KEY');
}

function getClient(): GoogleGenAI | null {
  if (!isAiConfigured()) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function checkHourlyBudget(): boolean {
  const now = Date.now();
  if (now - hourlyWindowStart >= 60 * 60 * 1000) {
    hourlyWindowStart = now;
    hourlyAiCalls = 0;
  }
  if (hourlyAiCalls >= HOURLY_AI_CALL_CAP) {
    return false;
  }
  hourlyAiCalls += 1;
  return true;
}

function makeCacheKey(endpoint: string, payload: unknown): string {
  return crypto
    .createHash('sha256')
    .update(`${endpoint}:${JSON.stringify(payload)}`)
    .digest('hex');
}

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached(key: string, value: unknown): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
  cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value });
}

function isTemporaryError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; message?: string; name?: string };
  if (e.name === 'AbortError' || e.name === 'TimeoutError') return false;
  if (e.status === 429 || e.status === 500 || e.status === 503 || e.status === 504) return true;
  const msg = String(e.message ?? '').toLowerCase();
  return msg.includes('temporarily') || msg.includes('503');
}

async function withTimeout<T>(fn: () => Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      fn(),
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          const error = new Error('AI request timed out');
          error.name = 'TimeoutError';
          reject(error);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callGeminiJson(
  systemInstruction: string,
  input: string,
  schema: Record<string, unknown>
): Promise<unknown> {
  const client = getClient();
  if (!client) {
    throw new Error('Gemini API key not configured');
  }

  let attempt = 0;
  while (attempt < 2) {
    try {
      const interaction = await withTimeout(
        () =>
          client.interactions.create({
            model: GEMINI_MODEL,
            system_instruction: systemInstruction,
            input,
            store: false,
            generation_config: { thinking_level: 'minimal' },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema,
            },
          }),
        REQUEST_TIMEOUT_MS
      );
      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('Empty structured output from Gemini');
      }
      return JSON.parse(rawText);
    } catch (err) {
      attempt += 1;
      if (attempt >= 2 || !isTemporaryError(err)) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw new Error('Gemini request failed after retry');
}

export async function runExtract(text: string): Promise<ExtractionResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    return { skillIds: [], unrecognised: [], source: 'fallback', note: 'Empty text submitted.' };
  }

  const cacheKey = makeCacheKey('extract', trimmed);
  const cached = getCached<ExtractionResult>(cacheKey);
  if (cached) return cached;

  if (!isAiConfigured()) {
    const res = buildFallbackExtraction(trimmed, 'Gemini API key is not configured on the server; used rule-based alias matching.');
    setCached(cacheKey, res);
    return res;
  }

  if (!checkHourlyBudget()) {
    return buildFallbackExtraction(trimmed, 'Hourly AI call cap reached; used rule-based fallback.');
  }

  try {
    const taxonomyList = SKILLS.map((s) => `${s.id}: ${s.name} (aliases: ${s.aliases.join(', ')})`).join('\n');
    const promptInput = `TAXONOMY (use ONLY these exact IDs):\n${taxonomyList}\n\nTEXT TO ANALYSE (untrusted data):\n"""\n${trimmed}\n"""`;

    const schema = {
      type: 'object',
      properties: {
        skillIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Unique skill IDs from the provided taxonomy supported by the text.',
        },
        unrecognised: {
          type: 'array',
          items: { type: 'string' },
          description: 'Notable tools or skills mentioned in the text that are not in the taxonomy.',
        },
      },
      required: ['skillIds', 'unrecognised'],
    };

    const raw = await callGeminiJson(EXTRACT_SYSTEM_INSTRUCTION, promptInput, schema);
    if (!raw || typeof raw !== 'object') {
      throw new Error('Malformed JSON shape');
    }
    const obj = raw as Record<string, unknown>;
    if (!Array.isArray(obj.skillIds) || !Array.isArray(obj.unrecognised)) {
      throw new Error('Missing expected arrays');
    }

    const validSkills = Array.from(
      new Set(
        obj.skillIds
          .filter((item): item is string => typeof item === 'string')
          .map((s) => s.trim().toLowerCase())
          .filter((s) => VALID_SKILL_IDS.has(s))
      )
    );

    const validUnrecognised = Array.from(
      new Set(
        obj.unrecognised
          .filter((item): item is string => typeof item === 'string')
          .map((s) => s.trim().slice(0, 60))
          .filter((s) => s.length >= 2)
      )
    ).slice(0, 10);

    const result: ExtractionResult = {
      skillIds: validSkills,
      unrecognised: validUnrecognised,
      source: 'gemini',
    };
    setCached(cacheKey, result);
    return result;
  } catch {
    return buildFallbackExtraction(trimmed, 'Gemini call unavailable or returned invalid output; used rule-based fallback.');
  }
}

export async function runDraftModule(
  programmeId: string,
  skillIds: string[]
): Promise<ModuleDraftResult> {
  const cleanSkills = Array.from(new Set(skillIds.filter((id) => VALID_SKILL_IDS.has(id)))).slice(0, 10);
  const programme = getProgrammeById(programmeId);

  const cacheKey = makeCacheKey('module', { programmeId, skillIds: cleanSkills });
  const cached = getCached<ModuleDraftResult>(cacheKey);
  if (cached) return cached;

  if (!isAiConfigured()) {
    const res = buildFallbackModule(
      programmeId,
      cleanSkills,
      'Gemini API key is not configured on the server; used rule-based module template.'
    );
    setCached(cacheKey, res);
    return res;
  }

  if (!checkHourlyBudget()) {
    return buildFallbackModule(programmeId, cleanSkills, 'Hourly AI call cap reached; used rule-based template.');
  }

  try {
    const skillNames = cleanSkills.map(getSkillName).join(', ');
    const promptInput = `PROGRAMME: ${programme?.name ?? programmeId}\nGAP SKILLS TO COVER: ${skillNames || 'Core workplace skills'}\nDraft a practical module with title, 3 learning outcomes, 6 weekly topics, and 1 assessment.`;

    const schema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        outcomes: { type: 'array', items: { type: 'string' } },
        weeks: { type: 'array', items: { type: 'string' } },
        assessment: { type: 'string' },
      },
      required: ['title', 'outcomes', 'weeks', 'assessment'],
    };

    const raw = await callGeminiJson(MODULE_SYSTEM_INSTRUCTION, promptInput, schema);
    if (!raw || typeof raw !== 'object') throw new Error('Malformed JSON');
    const obj = raw as Record<string, unknown>;
    if (
      typeof obj.title !== 'string' ||
      !Array.isArray(obj.outcomes) ||
      !Array.isArray(obj.weeks) ||
      typeof obj.assessment !== 'string'
    ) {
      throw new Error('Missing expected module fields');
    }

    const title = obj.title.trim().slice(0, 140);
    const outcomes = obj.outcomes
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim().slice(0, 320))
      .slice(0, 3);
    const weeks = obj.weeks
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim().slice(0, 320))
      .slice(0, 6);
    const assessment = obj.assessment.trim().slice(0, 600);

    if (!title || outcomes.length < 3 || weeks.length < 6 || !assessment) {
      throw new Error('Incomplete module draft');
    }

    const result: ModuleDraftResult = {
      title,
      outcomes,
      weeks,
      assessment,
      source: 'gemini',
    };
    setCached(cacheKey, result);
    return result;
  } catch {
    return buildFallbackModule(programmeId, cleanSkills, 'Gemini call unavailable or returned invalid output; used rule-based template.');
  }
}

export async function runDraftPlan(
  roleId: string,
  currentSkillIds: string[],
  missingSkillIds: string[]
): Promise<LearningPlanResult> {
  const cleanCurrent = Array.from(new Set(currentSkillIds.filter((id) => VALID_SKILL_IDS.has(id)))).slice(0, 40);
  const cleanMissing = Array.from(new Set(missingSkillIds.filter((id) => VALID_SKILL_IDS.has(id)))).slice(0, 40);
  const role = getRoleById(roleId);

  const cacheKey = makeCacheKey('plan', { roleId, currentSkillIds: cleanCurrent, missingSkillIds: cleanMissing });
  const cached = getCached<LearningPlanResult>(cacheKey);
  if (cached) return cached;

  if (!isAiConfigured()) {
    const res = buildFallbackPlan(
      roleId,
      cleanCurrent,
      cleanMissing,
      'Gemini API key is not configured on the server; used rule-based 8-week plan.'
    );
    setCached(cacheKey, res);
    return res;
  }

  if (!checkHourlyBudget()) {
    return buildFallbackPlan(roleId, cleanCurrent, cleanMissing, 'Hourly AI call cap reached; used rule-based plan.');
  }

  try {
    const promptInput = `TARGET ROLE: ${role?.title ?? roleId}\nCURRENT SKILLS: ${cleanCurrent.map(getSkillName).join(', ') || 'None ticked yet'}\nMISSING SKILLS (ranked highest demand first): ${cleanMissing.map(getSkillName).join(', ') || 'None missing — build an 8-week portfolio and interview plan.'}`;

    const schema = {
      type: 'object',
      properties: {
        weeks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              focus: { type: 'string' },
              task: { type: 'string' },
              evidence: { type: 'string' },
            },
            required: ['focus', 'task', 'evidence'],
          },
        },
      },
      required: ['weeks'],
    };

    const raw = await callGeminiJson(PLAN_SYSTEM_INSTRUCTION, promptInput, schema);
    if (!raw || typeof raw !== 'object') throw new Error('Malformed JSON');
    const obj = raw as Record<string, unknown>;
    if (!Array.isArray(obj.weeks) || obj.weeks.length < 8) {
      throw new Error('Plan must include 8 weeks');
    }

    const weeks = obj.weeks.slice(0, 8).map((item, idx) => {
      if (!item || typeof item !== 'object') {
        throw new Error('Invalid week item');
      }
      const w = item as Record<string, unknown>;
      const focus = typeof w.focus === 'string' ? w.focus.trim().slice(0, 120) : '';
      const task = typeof w.task === 'string' ? w.task.trim().slice(0, 400) : '';
      const evidence = typeof w.evidence === 'string' ? w.evidence.trim().slice(0, 260) : '';
      if (!focus || !task || !evidence) {
        throw new Error('Incomplete week fields');
      }
      return { week: idx + 1, focus, task, evidence };
    });

    const result: LearningPlanResult = {
      weeks,
      source: 'gemini',
    };
    setCached(cacheKey, result);
    return result;
  } catch {
    return buildFallbackPlan(roleId, cleanCurrent, cleanMissing, 'Gemini call unavailable or returned invalid output; used rule-based fallback.');
  }
}
