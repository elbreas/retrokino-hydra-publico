import { hText, hFold, hIds, hNumber } from './util.js';
import { hSecure } from './shield.js';
import { hConfig, hTtl, hSettingsKey } from './settings.js';
import { hCache, hCacheKey } from './cache.js';
import { hLog } from './diagnostics.js';
function hMetaImage(raw) { const u = hSecure(raw); return u && ['image.tmdb.org', 'upload.wikimedia.org', 'video.blender.org'].includes(u.hostname) ? u.href : undefined; }
export function hSanitizeMeta(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  for (const [key, max] of [['title', 150], ['originalTitle', 150], ['overview', 1500], ['certification', 40], ['tagline', 200]]) if (hText(raw[key], max)) out[key] = hText(raw[key], max);
  if (/^(18|19|20)\d{2}$/.test(String(raw.year))) out.year = String(raw.year);
  if (hNumber(raw.runtimeMinutes, 1, 1000)) out.runtimeMinutes = raw.runtimeMinutes;
  if (hNumber(raw.rating, 0, 10) !== undefined) out.rating = raw.rating;
  for (const key of ['poster', 'backdrop']) { const url = hMetaImage(raw[key]); if (url) out[key] = url; }
  if (Array.isArray(raw.genres)) out.genres = raw.genres.slice(0, 5).map(x => hText(x, 50)).filter(Boolean);
  if (Array.isArray(raw.directors)) out.directors = raw.directors.slice(0, 5).map(x => hText(x, 100)).filter(Boolean);
  if (Array.isArray(raw.cast)) out.cast = raw.cast.slice(0, 20).filter(x => hText(x?.name, 60)).map(x => ({ name: hText(x.name, 60), ...(hText(x.character, 60) ? { character: hText(x.character, 60) } : {}), ...(hMetaImage(x.photo) ? { photo: hMetaImage(x.photo) } : {}) }));
  const ids = hIds(raw.ids); if (Object.keys(ids).length) out.ids = ids;
  return out;
}
export async function hCineInfo(item, budget) {
  const local = { title: item.title, overview: item.summary || '', ...(item.year ? { year: item.year } : {}), genres: [item.genre || 'Otros'], ...(item.director ? { directors: [item.director] } : {}), ...(item.ids && Object.keys(item.ids).length ? { ids: item.ids } : {}), ...(item.runtimeMinutes ? { runtimeMinutes: item.runtimeMinutes } : {}), ...(item.poster ? { poster: item.poster } : {}), ...(item.backdrop ? { backdrop: item.backdrop } : {}) };
  if (hConfig('metadataEnabled', false) !== true || ['live', 'episode'].includes(item.kind) || typeof kino.meta !== 'function') return local;
  try {
    const cacheKey = hCacheKey('meta', [item.ref, item.title, item.year, item.ids]);
    if (item.panelLocal && hCache.get(cacheKey) === undefined) return local;
    const remote = await hCache.once(cacheKey, Math.min(hTtl(), 1800000), async () => {
      budget?.check(); const settings = hSettingsKey();
      const type = item.kind === 'series' ? 'series' : 'movie';
      const ids = hIds(item.ids);
      let value = {};
      if (Object.keys(ids).length) value = await kino.meta({ type, ids });
      else if (kino.meta.byTitle === true && item.year) value = await kino.meta({ type, title: item.title, year: item.year });
      if (settings !== hSettingsKey()) return {};
      budget?.check(); return hSanitizeMeta(value);
    });
    if (['imdb', 'tmdb'].some(key => item.ids?.[key] && remote.ids?.[key] && item.ids[key] !== remote.ids[key])) return local;
    if (remote.title && hFold(remote.title) !== hFold(item.title) && !Object.keys(hIds(item.ids)).length) return local;
    if (remote.year && item.year && String(remote.year) !== String(item.year)) return local;
    return { ...local, ...remote };
  } catch (e) { hLog('core', e?.code || 'unavailable'); return local; }
}
