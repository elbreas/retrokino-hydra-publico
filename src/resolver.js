import { hAddonStreams } from './addons.js';
import { H_ADDON_IDS } from './addon-config.js';
import { hPremiumStreams } from './premium.js';
import { hNasaStreams } from './nasa.js';
import { B } from './catalog.js';
import { hError, hPool, hText, hKey } from './util.js';
import { hOfficial, hSecure, hMime } from './shield.js';
import { hConfig, hHosts, hConcurrency, hTtl, hSettingsKey } from './settings.js';
import { hCache, hCacheKey } from './cache.js';
import { hRunConnector, hFind } from './connectors.js';
import { hTransport } from './network.js';
import { hVision } from './vision.js';
import { hTracks, hLanguageRank } from './tracks.js';
import { hLog } from './diagnostics.js';
export function hQualityRank(height, target) { return height <= target ? target - height : 10000 + height - target; }
async function hBlenderData(item, budget) {
  if (!item.uuid || hConfig('networkMetadata', false) !== true) return { streams: [], subtitles: [] };
  return hCache.once(hCacheKey('blender', [item.uuid, hSettingsKey()]), Math.min(300000, hTtl()), () => hRunConnector('blender', async () => {
    // Two bounded calls in parallel; only the video metadata is essential.
    const results = await Promise.allSettled([
      hTransport().request(B + '/api/v1/videos/' + item.uuid, { hosts: [new URL(B).hostname], budget }),
      hTransport().request(B + '/api/v1/videos/' + item.uuid + '/captions', { hosts: [new URL(B).hostname], retries: 0, budget })
    ]);
    if (results[0].status === 'rejected') throw results[0].reason;
    const data = results[0].value;
    if (!data || !Array.isArray(data.files)) throw hError('schema', 'La fuente cambió el formato de sus datos.');
    const n = Number(hConfig('quality', '720')), target = [480, 720, 1080, 1440, 2160].includes(n) ? n : 720;
    const streams = data.files.slice(0, 100).flatMap(file => {
      const url = hOfficial(file?.fileUrl), height = Number(file?.resolution?.id);
      if (!url || hMime(url) !== 'video/mp4' || !Number.isInteger(height) || height < 144 || height > 4320) return [];
      return [{ url, mime: 'video/mp4', label: (height + 'p · Blender').slice(0, 48), height, media: hVision({ container: 'mp4', sizeBytes: file.size, video: { height } }) }];
    }).sort((a, b) => hQualityRank(a.height, target) - hQualityRank(b.height, target));
    const captions = results[1].status === 'fulfilled' ? results[1].value : null;
    const subtitles = (Array.isArray(captions?.data) ? captions.data : []).slice(0, 30).flatMap(c => {
      const path = c?.captionPath; if (typeof path !== 'string') return [];
      const url = hOfficial(path.startsWith('/') && !path.startsWith('//') ? B + path : path), lang = hText(c?.language?.id, 12);
      if (!url || !/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/.test(lang) || !new URL(url).pathname.toLowerCase().endsWith('.vtt')) return [];
      return [{ lang, url, format: 'vtt' }];
    });
    return { streams, subtitles };
  }));
}
async function hItemStreams(item, budget) {
  if(H_ADDON_IDS.includes(item.connector))return hAddonStreams(item,budget);
  if(item.connector==='premiumtv')return hRunConnector('premiumtv',()=>hPremiumStreams(item,budget));
  if(item.connector==='nasa') return hNasaStreams(item,hConfig('subtitleLanguage','es-419')!=='off');
  if (item.connector === 'personal') {
    const stream = { url: item.url, mime: item.mime, label: 'Fuente propia' };
    if (item.subs && hConfig('subtitleLanguage', 'es-419') !== 'off') stream.subtitles = [{ lang: 'und', url: item.subs, format: new URL(item.subs).pathname.toLowerCase().endsWith('.srt') ? 'srt' : 'vtt' }];
    if (item.audio) stream.audioTracks = [{ lang: 'und', label: 'Audio configurado', url: item.audio }];
    return [stream];
  }
  if (item.connector === 'catalog') {
    return (item.streams || []).filter(s => !s.expiresAt || s.expiresAt > Date.now() + 5000).map(s => ({ url: s.url, mime: s.mime, label: s.label,
      ...(hVision(s.media) ? { media: hVision(s.media) } : {}),
      subtitles: hTracks(item.subtitles, item, hHosts(), 'subs', hConfig('subtitleLanguage', 'es-419')),
      audioTracks: hTracks(item.audioTracks, item, hHosts(), 'audio', hConfig('audioLanguage', 'es-419'))
    }));
  }
  const fallback = hOfficial(item.url); if (!fallback) throw hError('security', 'La dirección de reproducción no está autorizada.');
  let remote = { streams: [], subtitles: [] };
  try { remote = await hBlenderData(item, budget); } catch { /* local fallback; connector owns sanitized health reporting */ }
  const subs = hConfig('subtitleLanguage', 'es-419') === 'off' ? [] : remote.subtitles.sort((a, b) => hLanguageRank(a.lang, hConfig('subtitleLanguage', 'es-419')) - hLanguageRank(b.lang, hConfig('subtitleLanguage', 'es-419')));
  const target = Number(hConfig('quality', '720'));
  const snapshot = (item.files || []).filter(s=>hOfficial(s.url)&&hMime(s.url)==='video/mp4').map(s => ({ ...s, mime: 'video/mp4', media: hVision({ video: { height: s.height }, sizeBytes: s.sizeBytes }) })).sort((a,b) => hQualityRank(a.height,target)-hQualityRank(b.height,target));
  return [...remote.streams, ...snapshot, { url: fallback, mime: item.mime, label: 'Blender/Wikimedia · enlace base' }].map(({ height, sizeBytes, ...s }) => ({ ...s, ...(subs.length ? { subtitles: subs } : {}) }));
}
async function hResolveChoices(ref, budget) {
  if (typeof ref !== 'string' || ref.length > 128) throw hError('not_found', 'Referencia no disponible en Hydra.');
  const refs = hCache.get('sources:' + ref) || [ref];
  const items = (await hPool(refs.slice(0, 9), hConcurrency(), async r => { try { return await hFind(r, { budget }); } catch { return null; } })).filter(Boolean);
  if (!items.length) throw hError('not_found', 'Referencia no disponible en Hydra.');
  const results = await hPool(items, hConcurrency(), async item => { try { return await hItemStreams(item, budget); } catch (e) { hLog(item.connector, e?.code || 'unavailable'); return []; } }); let choices = results.flat();
  if (!choices.length && items.some(x => x.connector === 'catalog')) {
    const fresh = await hFind(ref, { fresh: true, budget });
    if (fresh) choices = await hItemStreams(fresh, budget);
  }
  choices = choices.filter((s, i, a) => hSecure(s.url,{query:items.some(x=>H_ADDON_IDS.includes(x.connector))}) && a.findIndex(x => x.url === s.url) === i).slice(0, 9);
  return { items, choices };
}
export async function hSourceOptions(ref, budget) {
  const { choices } = await hResolveChoices(ref, budget);
  if (budget && !budget.valid()) throw hError('config','La configuración cambió. Repite la operación.');
  return choices.map(s => ({ ref: 'copy:' + ref + ':' + hKey(s.url), label: s.label || 'Fuente autorizada', mime: s.mime, ...(s.media ? { media: s.media } : {}) }));
}
export async function hResolve(raw, budget) {
  let ref = raw, selected = null;
  if (typeof raw === 'string' && raw.startsWith('copy:')) {
    const parts = raw.split(':');
    if (parts.length !== 3 || !/^[a-zA-Z0-9._~-]{1,80}$/.test(parts[1]) || !/^[a-f0-9]{16}$/.test(parts[2])) throw hError('not_found', 'Copia no disponible.');
    ref = parts[1]; selected = parts[2];
  }
  let { items, choices } = await hResolveChoices(ref, budget);
  if (selected) choices = choices.filter(s => hKey(s.url) === selected);
  if (hConfig('verifyStreams', false) === true) {
    const checked = [];
    for (let offset = 0; offset < choices.length && !checked.length; offset += hConcurrency()) {
      const batch = await hPool(choices.slice(offset, offset + hConcurrency()), hConcurrency(), async stream => {
        try { await hTransport().request(stream.url, { hosts: [new URL(stream.url).hostname], method: 'HEAD', json: false, retries: 0, budget }); return stream; }
        catch (e) { hLog(items[0].connector, e?.code || 'unavailable'); return null; }
      });
      checked.push(...batch.filter(Boolean));
    }
    choices = checked;
  }
  if (budget && !budget.valid()) throw hError('config', 'La configuración cambió. Repite la operación.');
  if (!choices.length) throw hError('unavailable', 'No hay una copia disponible. Actualiza el catálogo o prueba más tarde.');
  const [primary, ...rest] = choices;
  // Each deferred copy gets its own complete Stream, including its own tracks.
  return { ...primary, ...(!selected && rest.length ? { alternatives: rest.map(s => ({ ref: 'copy:' + ref + ':' + hKey(s.url), label: s.label || 'Fuente autorizada' })) } : {}) };
}
