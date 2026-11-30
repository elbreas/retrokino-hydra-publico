// Optional provider-declared credits. No scene recognition, fingerprinting or remote requests.
import { hText } from './util.js';
import { hAdmit } from './shield.js';
export function hContextData(raw,item,hosts) {
  if(!raw||typeof raw!=='object'||raw.contentId!==item.externalId||(raw.edition||'')!==(item.edition||'')) return undefined;
  if(item.kind==='episode'&&(raw.season!==item.season||raw.episode!==item.number)) return undefined;
  let sourceUrl;try{sourceUrl=hAdmit(raw.sourceUrl,hosts);}catch{return undefined;}
  const clean=(rows,title)=>Array.isArray(rows)?rows.slice(0,20).flatMap(x=>{
    if(!x||typeof x.id!=='string'||!/^[-a-zA-Z0-9_]{1,60}$/.test(x.id)||!hText(x[title],100)) return [];
    return [{id:x.id,[title]:hText(x[title],100),...(title==='name'?{character:hText(x.character,100)}:{artist:hText(x.artist,100)})}];}):[];
  const cast=clean(raw.cast,'name'),music=clean(raw.music,'title');
  const ids=new Set(),unique=rows=>rows.filter(x=>{if(ids.has(x.id))return false;ids.add(x.id);return true;});
  const actors=unique(cast);ids.clear();const songs=unique(music);
  // Time mapping requires an exact, nonempty edition. Untimed credits are still usable.
  const cues=raw.edition&&Array.isArray(raw.cues)?raw.cues.slice(0,100).flatMap(c=>{
    if(!c||!Number.isInteger(c.startMs)||!Number.isInteger(c.endMs)||c.startMs<0||c.endMs<=c.startMs||c.endMs>86400000) return [];
    const actorIds=Array.isArray(c.castIds)?[...new Set(c.castIds.filter(id=>actors.some(a=>a.id===id)))].slice(0,8):[];
    const musicIds=Array.isArray(c.musicIds)?[...new Set(c.musicIds.filter(id=>songs.some(a=>a.id===id)))].slice(0,8):[];
    return actorIds.length||musicIds.length?[{startMs:c.startMs,endMs:c.endMs,castIds:actorIds,musicIds}]:[];
  }):[];
  return {sourceUrl,edition:item.edition||'',cast:actors,music:songs,cues};
}
export function hContextNow(info,positionMs,item) {
  if(!info||!info.edition||info.edition!==(item.edition||'')||!Number.isFinite(positionMs)||positionMs<0) return [];
  const active=info.cues.filter(c=>positionMs>=c.startMs&&positionMs<c.endMs).slice(0,5);
  const actors=new Set(active.flatMap(c=>c.castIds)),songs=new Set(active.flatMap(c=>c.musicIds));
  return [...info.cast.filter(a=>actors.has(a.id)).map(a=>'Reparto: '+a.name),...info.music.filter(a=>songs.has(a.id)).map(a=>'Música: '+a.title)].slice(0,12);
}
