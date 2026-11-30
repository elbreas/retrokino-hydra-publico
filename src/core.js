// Invocation entry guard: invalidate on configuration changes without resetting quarantines silently.
import { hSettingsKey } from './settings.js';
import { hCache } from './cache.js';
import { HydraBudget } from './network.js';
let hLastSettings;
export function hBegin(kind = 'catalog') {
  const key = hSettingsKey();
  if (hLastSettings !== key) { hCache.clear(); hLastSettings = key; }
  hCache.prune();
  return new HydraBudget({ durationMs: kind === 'resolve' ? 15000 : 12000, valid: () => key === hSettingsKey() });
}
