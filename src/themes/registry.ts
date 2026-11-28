import { pandaThemeDefinition } from './panda/schema';
import { barbieThemeDefinition } from './barbie/schema';
import { ThemeDefinition } from './types';

export const THEME_REGISTRY: Record<string, ThemeDefinition> = {
  'panda-theme': pandaThemeDefinition,
  'barbie-theme': barbieThemeDefinition,
};

export function getThemeDefinition(slug: string): ThemeDefinition | null {
  return THEME_REGISTRY[slug] ?? null;
}

export function getAllThemeDefinitions(): ThemeDefinition[] {
  return Object.values(THEME_REGISTRY);
}
