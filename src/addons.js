// Independently implemented, bounded Stremio TV protocol. No reference plugin is executed.
import { hAddonConfigs, H_ADDON_IDS } from './addon-config.js';
import { hAdmit, hSecure, hMime } from './shield.js';
import { hText, hKey, hError } from './util.js';
import { hHosts, hSettingsKey, hTtl } from './settings.js';
import { hTransport } from './network.js';
import { hCache, hCacheKey } from './cache.js';
import { hHealth } from './health.js';
import { hLog } from './diagnostics.js';
function config(id){return hAddonConfigs().find(x=>x.id===id);}
function cacheKey(id){return hCacheKey(id,['stremio',hSettingsKey()]);}
function key(raw){return typeof raw==='string'&&raw.length>0&&raw.length<=2000&&!/[\x00-\x1f\x7f]/.test(raw);}
function endpoint(c,kind,id){return c.base+'/'+kind+'/tv/'+encodeURIComponent(id)+'.json';}
async function get(c,url,budget){return hTransport().request(url,{hosts:[c.host],budget,retries:0});}
async function run(id,fn){
 const health=hHealth();health.before(id);const signature=hSettingsKey(),started=Date.now(),state=health.state(id);
 const current=()=>signature===hSettingsKey()&&state===health.state(id)&&!state.disabled&&!state.quarantine;
 try{const result=await fn();if(!current())throw hError('config','La configuración cambió.');health.success(id,Date.now()-started);return result;}
 catch(e){if(!current())throw hError('config','La configuración cambió.');if(['budget','busy','config'].includes(e?.code))state.probing=false;else health.failure(id,e?.code||'unavailable',Date.now()-started);hLog(id,e?.code||'unavailable');throw e;}
}
export function hAddonCatalogs(body){
 if(!body||!Array.isArray(body.catalogs)||body.catalogs.length>100)throw hError('schema','El addon no devolvió un manifiesto compatible.');
 const seen=new Set();return body.catalogs.filter(x=>x?.type==='tv'&&key(x.id)&&!/(adult|porn|xxx|18\+|upcoming|highlight)/i.test(x.id+' '+(x.name||''))).filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true;}).slice(0,2);
}
export function hAddonMetas(body,c,hosts){
 if(!body||!Array.isArray(body.metas)||body.metas.length>500)throw hError('schema','El addon cambió el formato del catálogo.');
 const out=[],seen=new Set();
 for(const raw of body.metas){
  if(!key(raw?.id)||seen.has(raw.id)||raw.type&&raw.type!=='tv'||/expired:notice|leaf_expired/i.test(raw.id)||/subscription expired|adult|porn|xxx|18\+/i.test(String(raw?.name||''))||/^\s*✅/.test(raw?.name||''))continue;
  const title=hText(raw.name,150);if(!title)continue;seen.add(raw.id);
  const ref='add-'+hKey(c.id+'\n'+c.base+'\n'+raw.id);
  const item={id:ref,ref,remoteId:raw.id,kind:'live',connector:c.id,title,source:c.name,categories:['live','sports'],genre:'Deportes',summary:hText(raw.description,1000),aliases:[],sourceUrl:new URL(c.base).origin};
  if(/[?&]isEnded=true/i.test(String(raw.poster||'')+' '+String(raw.background||'')))continue;
  if(typeof raw.poster==='string')try{const u=hAdmit(raw.poster,hosts);if(!/[?&]isEnded=true/i.test(raw.poster))item.poster=u;else continue;}catch{}
  out.push(item);if(out.length===100)break;
 }
 return out;
}
export async function hAddonItems(id,budget){
 const c=config(id);if(!c)return [];
 return hCache.once(cacheKey(id),Math.min(300000,hTtl()),()=>run(id,async()=>{
  const cats=hAddonCatalogs(await get(c,c.base+'/manifest.json',budget));const items=[];
  for(const cat of cats)items.push(...hAddonMetas(await get(c,endpoint(c,'catalog',cat.id),budget),c,hHosts()));
  return items.filter((x,i,a)=>a.findIndex(y=>y.ref===x.ref)===i).slice(0,100);
 }));
}
export function hAddonCached(ref){for(const c of hAddonConfigs()){const item=(hCache.get(cacheKey(c.id))||[]).find(x=>x.ref===ref);if(item)return item;}return null;}
export async function hAddonFind(ref,budget){const cached=hAddonCached(ref);if(cached)return cached;for(const c of hAddonConfigs()){try{const item=(await hAddonItems(c.id,budget)).find(x=>x.ref===ref);if(item)return item;}catch{}}return null;}
export function hAddonStreamList(body,hosts){
 if(!body||!Array.isArray(body.streams)||body.streams.length>100)throw hError('schema','El addon no devolvió fuentes válidas.');
 const out=[];
 for(const raw of body.streams){
  // Header proxies, torrents, DRM, external web players and encrypted sources are outside this adapter's contract.
  if(!raw||raw.infoHash||raw.externalUrl||raw.drm||raw.behaviorHints?.proxyHeaders||raw.headers)continue;
  const u=hSecure(raw.url,{query:true});if(!u)continue;
  const url=hAdmit(u.href,hosts,{query:true});const mime=hMime(u.origin+u.pathname);
  if(mime!=='application/x-mpegURL'||out.some(x=>x.url===url))continue;
  out.push({url,mime,label:hText(raw.name||raw.title,48)||'Addon autorizado'});if(out.length===9)break;
 }
 return out;
}
export async function hAddonStreams(item,budget){
 const c=config(item.connector);if(!c||!H_ADDON_IDS.includes(item.connector)||!key(item.remoteId)||item.ref!=='add-'+hKey(c.id+'\n'+c.base+'\n'+item.remoteId))throw hError('config','Reconfigura el addon autorizado.');
 return run(c.id,async()=>hAddonStreamList(await get(c,endpoint(c,'stream',item.remoteId),budget),hHosts()));
}
