import { H_ADDON_IDS } from './addon-config.js';
import { hNasaItems } from './nasa.js';
// Public Kino entry points; hBegin owns cache invalidation on every public invocation.
import { VERSION, API, hFold, hContentRef } from './util.js';
import { hBegin } from './core.js';
import { hConfig, hValidate, hOwn } from './settings.js';
import { hCache } from './cache.js';
import { hHealth } from './health.js';
import { hClearLogs, hDiagnosticReport, hLog } from './diagnostics.js';
import { hCollect, hFilter, hRank, hDeduplicate } from './fusion.js';
import { hFind, hFindCached } from './connectors.js';
import { EPISODES } from './catalog.js';
import { hHome, hAllRows, hPage, H_GROUPS, H_HOME_IDS } from './content.js';
import { hResolve } from './resolver.js';
import { hCineInfo } from './cineinfo.js';
import { hPanel } from './ui.js';
import { hScreen, hScreenEvent } from './screen.js';
import { hRemember } from './library.js';
import { OPEN } from './catalog.js';
export async function screen(ctx) { hBegin(); return hScreen(ctx); }
export async function screenEvent(ctx) { return hScreenEvent(ctx); }
export async function home() { const budget = hBegin(); return hHome(budget); }
export async function browse(ref, cursor) { const budget = hBegin(); return hPage(hDeduplicate(hFilter(await hCollect(budget), ref)), cursor); }
export async function search(query) {
  const budget = hBegin(), q = typeof query === 'string' ? { q: query } : query || {};
  if (!hFold(q.q)) return { items: [] };
  return hPage(hRank(hFilter(await hCollect(budget), q.within || 'all'), q), q.cursor);
}
export async function details(ref) { const budget = hBegin(), item = await hFind(hContentRef(ref), { budget }); return item ? hCineInfo(item, budget) : null; }
export async function episodes(ref) {
  const budget = hBegin(), item = await hFind(ref, { budget });
  if (!item || item.kind !== 'series') return { episodes: [] };
  const list = item.ref === 'caminandes' ? EPISODES : item.episodes || [];
  return { series: await hCineInfo(item, budget), episodes: list.map(x => ({ season: x.season, number: x.number, ref: x.ref, title: x.title,...(x.availabilityNote?{overview:x.availabilityNote}:{}) })).sort((a, b) => a.season - b.season || a.number - b.number) };
}
export async function resolve(ref) { const budget = hBegin('resolve'); return hResolve(ref, budget); }
export async function categories() { const budget = hBegin(); return (await hAllRows(budget)).map(x => ({ id: x.id, ref: x.ref, title: x.title })); }
export async function section(ctx) {
  const budget = hBegin(), rows = await hAllRows(budget), allowed = ['all', 'movies', 'series', 'animation', 'retro', 'shorts', 'own', 'live'];
  const tabs = [{ id: 'all', label: 'Inicio' }, ...H_GROUPS.filter(g => allowed.includes(g[0]) && rows.some(r => r.id === g[0])).map(g => ({ id: g[0], label: g[1].slice(0, 24) }))].slice(0, 8);
  const tab = tabs.some(t => t.id === ctx?.tab) ? ctx.tab : 'all';
  return { tabs, tab, hero: { title: 'Sintel', text: 'Una historia de Blender Open Movies. Descubre tu biblioteca en la pantalla de Hydra.', image:OPEN.find(x=>x.ref==='sintel')?.backdrop }, rows: tab === 'all' ? rows.filter(x => H_HOME_IDS.includes(x.id)) : rows.filter(x => x.id === tab) };
}
async function hLiveItems(budget) { return (await hCollect(budget)).filter(x => x.kind === 'live'); }
export async function liveCategories() { const budget = hBegin(), items = await hLiveItems(budget); return [...(items.some(x => x.connector === 'personal') ? [{ id: 'own-live', title: 'Mis canales autorizados', genre: 'otros' }] : []), ...(items.some(x => x.connector === 'catalog') ? [{ id: 'catalog-live', title: 'Canales del catálogo', genre: 'otros' }] : []), ...H_ADDON_IDS.filter(id=>items.some(x=>x.connector===id)).map(id=>({id:id+'-live',title:id==='nuvio-sports'?'Nuvio Sports':'CNCVerse',genre:'deportes'})), ...(items.some(x=>x.connector==='premiumtv')?[{id:'premiumtv-live',title:'PremiumTV · selección revisable',genre:'otros'}]:[])]; }
export async function liveChannels(arg) { const budget = hBegin(), id = arg?.categoryId; return { items: (await hLiveItems(budget)).filter(x => (id === 'own-live' && x.connector === 'personal') || (id === 'catalog-live' && x.connector === 'catalog') || (id==='premiumtv-live'&&x.connector==='premiumtv') || (H_ADDON_IDS.includes(x.connector)&&id===x.connector+'-live')).slice(0, 500).map(x => ({ id: x.id, ref: x.ref, title: x.title, categoryId: id })) }; }
export async function liveSearch(arg) { const budget = hBegin(), q = hFold(arg?.query); return { items: q.length < 2 ? [] : (await hLiveItems(budget)).filter(x => hFold(x.title).includes(q)).slice(0, 100).map(x => ({ id: x.id, ref: x.ref, title: x.title, categoryId: H_ADDON_IDS.includes(x.connector)?x.connector+'-live':x.connector === 'personal' ? 'own-live' : x.connector==='premiumtv'?'premiumtv-live':'catalog-live' })) }; }
export async function validateSettings(values) { return hValidate(values); }
export async function settingsStatus() {
  hBegin(); const diagnostic = hDiagnosticReport();
  return { privacyStatus: hConfig('networkMetadata', false) === true ? 'Activadas al resolver; sin cookies' : 'Desactivadas', catalogStatus: OPEN.length+' obras abiertas · '+hNasaItems().length+' documentales NASA · 3 episodios · ' + hOwn('ownMovies').length + ' videos propios · ' + hOwn('ownLive', true).length + ' canales propios', healthStatus: diagnostic.connectors.map(x => x.id + ': ' + x.status).join(' · ').slice(0, 200), cacheStatus: diagnostic.cache.entries + ' entradas · ' + diagnostic.cache.bytes + '/' + diagnostic.cache.limitBytes + ' bytes', releaseStatus: VERSION + ' alpha · API ' + API + ' · pruebas físicas pendientes' };
}
export async function action(key) {
  hBegin();
  if (key === 'clearCache') { hCache.clear(); return { message: 'Caché temporal eliminada.' }; }
  if (key === 'clearLogs') { hClearLogs(); return { message: 'Registros locales eliminados.' }; }
  if (key === 'resetConnectors') { for (const id of ['blender', 'personal', 'catalog', 'nasa', 'premiumtv',...H_ADDON_IDS]) hHealth().reset(id); hCache.clear(); return { message: 'Fuentes restablecidas. La siguiente consulta revisará sus datos.' }; }
  if (key === 'disableCatalog') { hHealth().disable('catalog', true); hCache.clear(); return { message: 'Conector de catálogo desactivado manualmente.' }; }
  if (key !== 'selfcheck') return null;
  const errors = hValidate({ ownMovies: hConfig('ownMovies', []), ownLive: hConfig('ownLive', []), catalogUrl: hConfig('catalogUrl', ''), authorizedHosts: hConfig('authorizedHosts', []) });
  return { message: errors ? 'Hay entradas inválidas. Revisa los ajustes de fuentes.' : 'Configuración local válida. Este diagnóstico no comprueba red ni reproducción.' };
}
export async function panel(context) { hBegin(); return hPanel({...context,ref:hContentRef(context?.ref)}); }
export async function panelAction(action, context) { hBegin(); return action?.key === 'showDiagnostics' ? { message: 'Hydra ' + VERSION + ' · ' + hDiagnosticReport().cache.entries + ' entradas de caché local.' } : null; }
export async function playerEvent(event, context) {
  hBegin(); const ref = hContentRef(context?.ref);
  const item = hFindCached(ref); const id = item?.connector || (/^cat-[a-f0-9]{16}$/.test(ref || '') ? 'catalog' : null);
  if (id && event?.type === 'failed') { hHealth().failure(id, 'playback'); hLog(id, 'playback'); hCache.clear(); }
  if (id && event?.type === 'started') {hHealth().playbackSuccess(id);hRemember(item?.seriesRef||ref);}
  return null;
}
