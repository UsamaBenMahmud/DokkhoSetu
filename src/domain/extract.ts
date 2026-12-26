import { SKILLS, UNTRACKED_WATCHLIST } from './taxonomy';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildWholePhraseRegex(alias: string): RegExp {
  const escaped = escapeRegex(alias.trim().toLowerCase());
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
}

export function extractSkillsByAlias(text: string): {
  skillIds: string[];
  unrecognised: string[];
} {
  if (typeof text !== 'string' || !text.trim()) {
    return { skillIds: [], unrecognised: [] };
  }

  const lower = text.toLowerCase();
  const matched = new Set<string>();

  for (const skill of SKILLS) {
    for (const alias of skill.aliases) {
      const pattern = buildWholePhraseRegex(alias);
      if (pattern.test(lower)) {
        matched.add(skill.id);
        break;
      }
    }
  }

  const unrecognised: string[] = [];
  for (const item of UNTRACKED_WATCHLIST) {
    const pattern = buildWholePhraseRegex(item.pattern);
    if (pattern.test(lower)) {
      unrecognised.push(item.label);
    }
  }

  return {
    skillIds: Array.from(matched),
    unrecognised,
  };
}
