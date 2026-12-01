import { hAddonItems, hAddonCached, hAddonFind } from './addons.js';
import { hAddonConfigs } from './addon-config.js';
import { hPremiumItems } from './premium.js';
import { hNasaItems } from './nasa.js';
import { hContextData } from './context.js';
// Independently implemented connectors. Reference plugins are never executed or imported.
import { OPEN, SERIES, EPISODES } from './catalog.js';
import { hText, hKey, hIds, hNumber, hError } from './util.js';
import { hSecure, hAdmit, hMime, hAssertTree } from './shield.js';
import { hConfig, hOwn, hHosts, hTtl, hSettingsKey, hCatalogUrls } from './settings.js';
import { hCache, hCacheKey } from './cache.js';
import { hTransport } from './network.js';
import { hHealth } from './health.js';
import { hLog } from './diagnostics.js';
export const H_CATEGORY_IDS = ['movies', 'series', 'anime', 'animation', 'documentaries', 'classics', 'retro', 'shorts', 'live', 'sports', 'education', 'personal'];
export function hBuiltins() {
  return [...OPEN.map(x => ({ ...x, connector: 'blender', categories: ['movies', 'animation', 'shorts', ...(Number(x.year) <= 2012 ? ['retro'] : [])] })), { ...SERIES, connector: 'blender', categories: ['series', 'animation'] }];
}
export function hPersonal() { return [...hOwn('ownMovies'), ...hOwn('ownLive', true)]; }
export function hCatalogItem(raw, hosts, series = null) {
  if (!raw || typeof raw !== 'object' || !/^[A-Za-z0-9._~-]{1,80}$/.test(raw.id || '')) throw hError('schema', 'El catálogo contiene un identificador inválido.');
  const kind = series ? 'episode' : raw.kind;
  if (!['movie', 'series', 'episode', 'live'].includes(kind)) throw hError('schema', 'El catálogo contiene un tipo no admitido.');
  if (kind === 'episode' && !series) throw hError('schema', 'Los episodios deben pertenecer a una serie y declarar temporada y número.');
  const title = typeof raw.title === 'string' ? hText(raw.title, 150) : ''; if (!title) throw hError('schema', 'Falta el título de un contenido.');
  const license = hText(raw.license || series?.license, 100); if (!license) throw hError('schema', 'El catálogo debe declarar licencia o autorización.');
  const sourceUrl = raw.sourceUrl || series?.sourceUrl;
  if (!hSecure(sourceUrl)) throw hError('schema', 'El catálogo debe indicar la página de origen de cada obra.');
  const namespace = hKey(hConfig('catalogUrl', ''));
  const id = 'cat-' + hKey(namespace + ':' + (series ? series.externalId + ':' : '') + raw.id);
  const item = { id, ref: id, externalId: raw.id, title, kind, connector: 'catalog', source: 'Catálogo propio', license, sourceUrl, aliases: Array.isArray(raw.aliases) ? raw.aliases.slice(0, 5).map(x => hText(x, 150)).filter(Boolean) : [], summary: hText(raw.overview, 1500), genre: hText(raw.genres?.[0], 50) || (kind === 'live' ? 'En vivo' : 'Personal'), categories: Array.isArray(raw.categories) ? raw.categories.filter(x => H_CATEGORY_IDS.includes(x)).slice(0, 6) : [kind === 'series' ? 'series' : kind === 'live' ? 'live' : 'movies'], ids: hIds(raw.ids), edition: hText(raw.edition, 60) };
  if (/^(18|19|20)\d{2}$/.test(String(raw.year))) item.year = String(raw.year);
  for (const field of ['poster', 'backdrop']) if (raw[field]) item[field] = hAdmit(raw[field], hosts);
  if (hNumber(raw.runtimeMinutes, 1, 1000)) item.runtimeMinutes = raw.runtimeMinutes;
  if (hText(raw.originalTitle, 150)) item.originalTitle = hText(raw.originalTitle, 150);
  if (series) {
    if (!Number.isInteger(raw.season) || raw.season < 0 || raw.season > 999 || !Number.isInteger(raw.number) || raw.number < 1 || raw.number > 9999) throw hError('schema', 'La temporada o el episodio no es válido.');
    item.season = raw.season; item.number = raw.number; item.seriesRef = series.ref;
  }
  if (kind !== 'series') {
    const streams = Array.isArray(raw.streams) ? raw.streams : raw.url ? [{ url: raw.url }] : [];
    if (!streams.length || streams.length > 9) throw hError('schema', 'Cada contenido necesita entre 1 y 9 fuentes directas.');
    item.streams = streams.map(s => {
      const url = hAdmit(s?.url, hosts), mime = hMime(url);
      if (!mime || (kind === 'live' && mime !== 'application/x-mpegURL')) throw hError('schema', 'El formato de reproducción no está admitido.');
      return { url, mime, label: hText(s.label, 48) || 'Fuente autorizada', media: s.media, expiresAt: hNumber(s.expiresAt, 1, Number.MAX_SAFE_INTEGER) };
    });
    item.subtitles = Array.isArray(raw.subtitles) ? raw.subtitles.slice(0, 30) : [];
    item.audioTracks = Array.isArray(raw.audioTracks) ? raw.audioTracks.slice(0, 30) : [];
  } else {
    if (!Array.isArray(raw.episodes) || !raw.episodes.length || raw.episodes.length > 300) throw hError('schema', 'La serie debe incluir entre 1 y 300 episodios disponibles.');
    item.episodes = raw.episodes.map(x => hCatalogItem(x, hosts, item));
    const keys = new Set();
    for (const e of item.episodes) { const k = e.season + ':' + e.number; if (keys.has(k)) throw hError('schema', 'La serie repite un episodio.'); keys.add(k); }
  }
  if(raw.cineInfo) item.cineInfo=hContextData(raw.cineInfo,item,hosts);
  return item;
}
export function hParseCatalog(data) {
  hAssertTree(data);
  if (!data || data.schemaVersion !== 1 || !Array.isArray(data.items) || data.items.length > 300) throw hError('schema', 'Catálogo incompatible: se necesita schemaVersion 1 y hasta 300 títulos.');
  const items = data.items.map(x => hCatalogItem(x, hHosts())), seen = new Set(), refs = new Set(); let episodes = 0;
  for (const item of items) {
    if (seen.has(item.externalId)) throw hError('schema', 'El catálogo repite un identificador.'); seen.add(item.externalId);
    for (const entry of [item, ...(item.episodes || [])]) { if (refs.has(entry.ref)) throw hError('schema', 'El catálogo contiene referencias en conflicto.'); refs.add(entry.ref); }
    episodes += item.episodes?.length || 0;
  }
  if (episodes > 500) throw hError('too_large', 'El catálogo supera 500 episodios.');
  return items;
}
export async function hRunConnector(id, fn) {
  const health = hHealth(); health.before(id);
  const started = Date.now(), settings = hSettingsKey(), state = health.state(id);
  const current = () => settings === hSettingsKey() && health.state(id) === state && !state.disabled && !state.quarantine;
  try {
    const value = await fn();
    if (!current()) throw hError('config', 'La configuración de la fuente cambió. Repite la operación.');
    health.success(id, Date.now() - started); return value;
  } catch (e) {
    if (!current()) throw hError('config', 'La configuración de la fuente cambió. Repite la operación.');
    const code = e?.code || 'unavailable';
    if (['budget', 'busy', 'config'].includes(code)) state.probing = false;
    else health.failure(id, code, Date.now() - started);
    hLog(id, code, Date.now() - started); throw e;
  }
}
export async function hRemoteCatalog({ fresh = false, budget } = {}) {
  const url = hConfig('catalogUrl', ''); if (!url) return [];
  const key = hCacheKey('catalog', [url, hSettingsKey()]);
  if (fresh) hCache.drop(key);
  return hCache.once(key, hTtl(), () => hRunConnector('catalog', async () => {
    let last;
    for(const address of hCatalogUrls()) {
      try {return hParseCatalog(await hTransport().request(address,{hosts:hHosts(),budget}));}
      catch(e) {if(!['network','timeout','http_403','http_404','http_410','http_500','rate_limited','invalid_json','schema'].includes(e?.code)) throw e;last=e;}
    }
    throw last||hError('unavailable','No hay catálogo disponible.');
  }));
}
export function hConnectorList(budget) {
  return [...hAddonConfigs().map(c=>({id:c.id,load:()=>hAddonItems(c.id,budget)})),{ id: 'blender', load: async () => hBuiltins() }, { id: 'personal', load: async () => hPersonal() }, {id:'nasa',load:async()=>hNasaItems()}, {id:'premiumtv',load:async()=>hPremiumItems()}, ...(hConfig('catalogUrl', '') ? [{ id: 'catalog', load: () => hRemoteCatalog({ budget }) }] : [])];
}
export function hFindCached(ref) {
  const local = hLocalFind(ref) || hAddonCached(ref); if (local) return local;
  const url = hConfig('catalogUrl', '');
  const items = hCache.get(hCacheKey('catalog', [url, hSettingsKey()])) || [];
  return items.flatMap(x => [x, ...(x.episodes || [])]).find(x => x.ref === ref) || null;
}
export function hLocalFind(ref) { return [...hBuiltins(), ...hNasaItems(), ...hPremiumItems(), ...EPISODES.map(x => ({ ...x, kind: 'episode', connector: 'blender', title: x.title, seriesRef: SERIES.ref })), ...hPersonal()].find(x => x.ref === ref); }
export async function hFind(ref, { fresh = false, budget } = {}) {
  const local = hLocalFind(ref) || hAddonCached(ref); if (local) return local;
  if(typeof ref==='string'&&/^add-[a-f0-9]{16}$/.test(ref))return hAddonFind(ref,budget);
  if (typeof ref !== 'string' || !/^cat-[a-f0-9]{16}$/.test(ref)) return null;
  const items = await hRemoteCatalog({ fresh, budget }); return items.flatMap(x => [x, ...(x.episodes || [])]).find(x => x.ref === ref) || null;
}
