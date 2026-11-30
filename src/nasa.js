// Curated official NASA video library. No unrestricted search or third-party hosts.
import { H_NASA } from './nasa-data.js';
import { hText } from './util.js';
export const H_NASA_HOST='images-assets.nasa.gov';
export function hNasaAssetUrl(raw,id) {
  if(typeof raw!=='string'||typeof id!=='string'||id.length>180||/[\\/\x00-\x1f\x7f]/.test(id)||/[\\\x00-\x1f\x7f]/.test(raw)) return null;
  try {
    const u=new URL(raw);
    if(!['https:','http:'].includes(u.protocol)||u.hostname!==H_NASA_HOST||u.port||u.username||u.password||u.search||u.hash) return null;
    const path=decodeURIComponent(u.pathname),prefix='/video/'+id+'/';
    if(!path.startsWith(prefix)||path.slice(prefix.length).includes('/')||!path.slice(prefix.length)) return null;
    // NASA's manifests advertise HTTP assets; the plugin only returns their HTTPS equivalents.
    u.protocol='https:';return u.href;
  }catch{return null;}
}
export function hNasaManifest(raw,id) {
  if(!Array.isArray(raw)||raw.length>200) return {files:[],subtitles:[]};
  const urls=[...new Set(raw.map(x=>hNasaAssetUrl(x,id)).filter(Boolean))];
  const order=['medium','large','small','mobile','orig'];
  const files=urls.flatMap(url=>{const match=/~(medium|large|small|mobile|orig)\.mp4$/i.exec(new URL(url).pathname);return match?[{url,rendition:match[1].toLowerCase(),label:'NASA · '+match[1].toLowerCase()+' (sin medir píxeles)'}]:[];}).sort((a,b)=>order.indexOf(a.rendition)-order.indexOf(b.rendition)).slice(0,5);
  const subtitles=urls.filter(url=>/\.(srt|vtt)$/i.test(new URL(url).pathname)).slice(0,2).map(url=>({url,lang:'und',contentId:id}));
  return {files,subtitles};
}
export function hNasaItems() {
  return H_NASA.map(raw=>({...raw,id:raw.ref,kind:'movie',connector:'nasa',source:'NASA · documental',genre:'Documental educativo',categories:['documentaries','education'],aliases:(raw.aliases||[]).map(x=>hText(x,100)),externalId:raw.nasaId}));
}
export function hNasaStreams(item,subtitlesEnabled=true) {
  const parsed=hNasaManifest(item.files?.map(x=>x.url)||[],item.nasaId);
  const subs=hNasaManifest(item.subtitles?.map(x=>x.url)||[],item.nasaId).subtitles;
  return parsed.files.map(s=>({url:s.url,mime:'video/mp4',label:s.label,...(subtitlesEnabled&&subs.length?{subtitles:subs.map(t=>({url:t.url,lang:'und',format:new URL(t.url).pathname.endsWith('.vtt')?'vtt':'srt'}))}:{})}));
}
