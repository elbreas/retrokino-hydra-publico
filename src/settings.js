import { hAddonConfigs } from './addon-config.js';
import { H_PREMIUM_HOST } from './premium-data.js';
import { H_NASA_HOST } from './nasa.js';
import { hText, hKey } from './util.js';
import { hSecure, hMime, H_FIXED_HOSTS } from './shield.js';
export function hConfig(key, fallback) {
  try { const value = kino.config.get(key); return value == null ? fallback : value; } catch { return fallback; }
}
export function hConcurrency() { const n = Number(hConfig('concurrency', '2')); return [1, 2, 3].includes(n) ? n : 2; }
export function hTtl() { const n = Number(hConfig('cacheMinutes', '15')); return [0, 5, 15, 60].includes(n) ? n * 60000 : 900000; }
export function hConfiguredHosts(values) {
  const list = values?.authorizedHosts ?? hConfig('authorizedHosts', []);
  return Array.isArray(list) ? [...new Set(list.slice(0, 20).map(x => hSecure(x?.url)?.hostname).filter(Boolean))] : [];
}
export function hCatalogUrls() {
  const primary=hConfig('catalogUrl',''); if(!hSecure(primary)) return [];
  const rows=hConfig('authorizedHosts',[]);return [...new Set([primary,...(Array.isArray(rows)?rows.filter(x=>{const a=hSecure(x?.url),b=hSecure(x?.backup);return a&&b&&a.hostname===b.hostname;}).slice(0,2).map(x=>x.backup):[])])];
}
export function hHosts() {
  
  return [...new Set([...H_FIXED_HOSTS, H_NASA_HOST, H_PREMIUM_HOST, ...hConfiguredHosts(), ...hCatalogUrls().map(x=>new URL(x).hostname)])];
}
export function hParseOwn(input, live = false) {
  if (!input || typeof input !== 'object') return null;
  const u = hSecure(input.url), title = typeof input.title === 'string' ? hText(input.title, 150) : '', mime = u && hMime(u.href);
  if (!u || !title || !mime || (live && mime !== 'application/x-mpegURL')) return null;
  const track = (raw, extensions) => { const t = hSecure(raw); return t && extensions.some(ext => t.pathname.toLowerCase().endsWith(ext)) ? t.href : null; };
  const subs = !live && input.subs ? track(input.subs, ['.vtt', '.srt']) : null;
  const audio = !live && input.audio ? track(input.audio, ['.m4a', '.mp3', '.aac', '.ogg', '.opus', '.flac', '.wav', '.webm']) : null;
  if (!live && ((input.subs && !subs) || (input.audio && !audio))) return null;
  const id = (live ? 'live-' : 'own-') + hKey(title + '\n' + u.href);
  return { id, ref: id, title, kind: live ? 'live' : 'movie', url: u.href, mime, source: 'Propio', connector: 'personal', genre: live ? 'En vivo' : 'Personal', summary: 'Fuente autorizada configurada por ti.', aliases: [], subs, audio, categories: ['personal'] };
}
export function hOwn(key, live = false) {
  const list = hConfig(key, []); if (!Array.isArray(list)) return [];
  return list.slice(0, 20).map(x => hParseOwn(x, live)).filter(Boolean).filter((x, i, a) => a.findIndex(y => y.id === x.id) === i);
}
export function hValidate(values) {
  const errors = {};
  for (const [key, live] of [['ownMovies', false], ['ownLive', true]]) {
    const list = values?.[key]; if (list == null) continue;
    if (!Array.isArray(list) || list.length > 20) { errors[key] = 'Máximo 20 entradas.'; continue; }
    const seen = new Set();
    for (let i = 0; i < list.length; i++) {
      const x = hParseOwn(list[i], live);
      if (!x) { errors[key] = 'Entrada ' + (i + 1) + ': revisa título, HTTPS y formatos; sin claves ni parámetros.'; break; }
      if (seen.has(x.id)) { errors[key] = 'Entrada ' + (i + 1) + ': duplicada.'; break; } seen.add(x.id);
    }
  }
  if (values?.catalogUrl && !hSecure(values.catalogUrl)) errors.catalogUrl = 'Usa un catálogo JSON HTTPS sin credenciales ni parámetros.';
  if (values?.authorizedHosts != null) {
    const rows = values.authorizedHosts;
    if (!Array.isArray(rows) || rows.length > 20 || rows.some(x => { const u = hSecure(x?.url); return !u || (!x.addon && u.pathname !== '/') || (x.backup&&(!hSecure(x.backup)||hSecure(x.backup).hostname!==u.hostname)); })) errors.authorizedHosts = 'Orígenes HTTPS públicos y hasta dos espejos alojados en esos orígenes.';
    if(Array.isArray(rows)){const requested=rows.filter(x=>x?.addon);if(requested.length>2||hAddonConfigs(values).length!==requested.length)errors.authorizedHosts='Addon: URL HTTPS válida y confirmación nuvio-sports:AUTORIZADO o cncverse:AUTORIZADO, una entrada de cada tipo y sin espejo/PremiumTV.';}
    if(Array.isArray(rows)&&rows.filter(x=>x?.backup).length>2) errors.authorizedHosts='Máximo dos catálogos espejo.';
    if(Array.isArray(rows)&&rows.some(x=>x?.premium && (typeof x.premium!=='string'||x.premium.trim().toUpperCase()!=='ACTIVAR'||hSecure(x?.url)?.hostname!==H_PREMIUM_HOST))) errors.authorizedHosts='Confirmación PremiumTV: usa el origen de la selección y escribe ACTIVAR.';
  }
  const selects = { quality: ['480', '720', '1080', '1440', '2160'], concurrency: ['1', '2', '3'], cacheMinutes: ['0', '5', '15', '60'], audioLanguage: ['es-419', 'es-ES', 'original'], subtitleLanguage: ['es-419', 'es-ES', 'en', 'off'] };
  for (const [key, options] of Object.entries(selects)) if (values?.[key] != null && !options.includes(values[key])) errors[key] = 'Elige una opción disponible.';
  for (const key of ['networkMetadata', 'metadataEnabled', 'verifyStreams']) if (values?.[key] != null && typeof values[key] !== 'boolean') errors[key] = 'Usa activado o desactivado.';
  return Object.keys(errors).length ? errors : null;
}
export function hSettingsKey() {
  const keys = ['ownMovies', 'ownLive', 'authorizedHosts', 'catalogUrl', 'quality', 'networkMetadata', 'metadataEnabled', 'audioLanguage', 'subtitleLanguage', 'cacheMinutes', 'concurrency', 'verifyStreams'];
  return hKey(JSON.stringify(keys.map(k => [k, hConfig(k, null)])));
}
