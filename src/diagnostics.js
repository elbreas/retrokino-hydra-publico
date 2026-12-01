import { H_ADDON_IDS, hAddonConfigs } from './addon-config.js';
import { hPremiumEnabled } from './premium.js';
import { VERSION, API } from './util.js';
import { hStorageGet, hStorageSet, hCache } from './cache.js';
import { hHealth } from './health.js';
import { hConfig } from './settings.js';
import { hTransport } from './network.js';
const H_CODES = ['network', 'timeout', 'too_large', 'security', 'invalid_json', 'schema', 'http_403', 'http_404', 'http_410', 'rate_limited', 'http_500', 'unavailable', 'playback', 'circuit_open', 'quarantine', 'disabled', 'config', 'budget', 'busy'];
let hLogs;
export function hLog(connector, code, ms = 0) {
  if (!hLogs) { const saved = hStorageGet('logs'); hLogs = (Array.isArray(saved) ? saved : []).filter(x => x && ['blender', 'personal', 'catalog', 'nasa', 'premiumtv', 'core',...H_ADDON_IDS].includes(x.connector) && H_CODES.includes(x.code)).map(x => ({ at: Number.isFinite(x.at) ? x.at : 0, connector: x.connector, code: x.code, ms: Number.isFinite(x.ms) ? x.ms : 0 })).slice(-39); }
  hLogs.push({ at: Math.floor(Date.now() / 60000) * 60000, connector: ['blender', 'personal', 'catalog', 'nasa', 'premiumtv',...H_ADDON_IDS].includes(connector) ? connector : 'core', code: H_CODES.includes(code) ? code : 'unavailable', ms: Math.max(0, Math.min(60000, Math.round(ms))) });
  hLogs = hLogs.slice(-40); hStorageSet('logs', hLogs);
}
export function hClearLogs() { hLogs = []; hStorageSet('logs', []); }
export function hDiagnosticReport() {
  const saved = hLogs || hStorageGet('logs');
  const errors = (Array.isArray(saved) ? saved : []).filter(x => x && ['blender', 'personal', 'catalog', 'nasa', 'premiumtv', 'core',...H_ADDON_IDS].includes(x.connector) && H_CODES.includes(x.code)).map(x => ({ at: Number.isFinite(x.at) ? x.at : 0, connector: x.connector, code: x.code, ms: Number.isFinite(x.ms) ? x.ms : 0 })).slice(-40);
  return { version: VERSION, apiVersion: API, release: 'alpha; dispositivo pendiente', cache: hCache.stats(), network: hTransport().stats(), connectors: ['blender', 'personal', 'catalog', 'nasa', 'premiumtv',...H_ADDON_IDS].map(id => hHealth().report(id, H_ADDON_IDS.includes(id)?hAddonConfigs().some(c=>c.id===id):id==='premiumtv'?hPremiumEnabled():id !== 'catalog' || !!hConfig('catalogUrl', ''), id === 'catalog'||H_ADDON_IDS.includes(id))), errors, networkMetadata: hConfig('networkMetadata', false) === true, cineInfoNetwork: hConfig('metadataEnabled', false) === true };
}
