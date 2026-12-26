import {
  buildFallbackExtraction,
  buildFallbackModule,
  buildFallbackPlan,
} from '../domain/fallbacks';
import type {
  ExtractionResult,
  LearningPlanResult,
  ModuleDraftResult,
} from '../domain/types';

export interface HealthResponse {
  status: string;
  aiConfigured: boolean;
  time: string;
  model?: string;
}

export async function checkServerHealth(): Promise<HealthResponse> {
  const res = await fetch('/api/health', { method: 'GET' });
  if (!res.ok) {
    throw new Error(`Health check failed with status ${res.status}`);
  }
  return (await res.json()) as HealthResponse;
}

export async function extractSkillsClient(text: string): Promise<ExtractionResult> {
  try {
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (res.status === 429) {
      return buildFallbackExtraction(text, 'Rate limit reached on server; ran rule-based fallback in your browser.');
    }
    if (!res.ok) {
      const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(errBody?.error || `Request failed (${res.status})`);
    }
    const data = (await res.json()) as ExtractionResult;
    if (!Array.isArray(data.skillIds) || !Array.isArray(data.unrecognised)) {
      throw new Error('Malformed server response');
    }
    return data;
  } catch {
    return buildFallbackExtraction(
      text,
      'Could not reach the server; ran rule-based fallback directly in your browser.'
    );
  }
}

export async function draftModuleClient(
  programmeId: string,
  skillIds: string[]
): Promise<ModuleDraftResult> {
  try {
    const res = await fetch('/api/module', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ programmeId, skillIds }),
    });
    if (res.status === 429) {
      return buildFallbackModule(programmeId, skillIds, 'Rate limit reached on server; ran rule-based template in your browser.');
    }
    if (!res.ok) {
      const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(errBody?.error || `Request failed (${res.status})`);
    }
    const data = (await res.json()) as ModuleDraftResult;
    if (!data.title || !Array.isArray(data.outcomes) || !Array.isArray(data.weeks)) {
      throw new Error('Malformed server response');
    }
    return data;
  } catch {
    return buildFallbackModule(
      programmeId,
      skillIds,
      'Could not reach the server; ran rule-based template directly in your browser.'
    );
  }
}

export async function draftPlanClient(
  roleId: string,
  currentSkillIds: string[],
  missingSkillIds: string[]
): Promise<LearningPlanResult> {
  try {
    const res = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId, currentSkillIds, missingSkillIds }),
    });
    if (res.status === 429) {
      return buildFallbackPlan(
        roleId,
        currentSkillIds,
        missingSkillIds,
        'Rate limit reached on server; ran rule-based plan in your browser.'
      );
    }
    if (!res.ok) {
      const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(errBody?.error || `Request failed (${res.status})`);
    }
    const data = (await res.json()) as LearningPlanResult;
    if (!Array.isArray(data.weeks) || data.weeks.length === 0) {
      throw new Error('Malformed server response');
    }
    return data;
  } catch {
    return buildFallbackPlan(
      roleId,
      currentSkillIds,
      missingSkillIds,
      'Could not reach the server; ran rule-based plan directly in your browser.'
    );
  }
}
