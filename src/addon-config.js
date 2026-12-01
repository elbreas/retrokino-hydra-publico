// Original Hydra configuration: no vendor profiles, accounts or secrets.
import { hSecure } from './shield.js';
export const H_ADDON_IDS = ['nuvio-sports','cncverse'];
export function hAddonConfigs(values) {
  let rows=values?.authorizedHosts;
  if(rows===undefined)try{rows=kino.config.get('authorizedHosts');}catch{rows=[];}
  if(!Array.isArray(rows))return [];
  const out=[];
  for(const row of rows.slice(0,20)){
    if(typeof row?.addon!=='string')continue;
    const id=H_ADDON_IDS.find(x=>row.addon===x+':AUTORIZADO'),u=hSecure(row.url);
    if(!id||!u||out.some(x=>x.id===id)||row.backup||row.premium||/%(?:2e|2f|5c|00)/i.test(row.url))continue;
    out.push({id,base:u.href.replace(/\/$/,''),host:u.hostname,name:id==='nuvio-sports'?'Nuvio Sports':'CNCVerse'});
  }
  return out;
}
