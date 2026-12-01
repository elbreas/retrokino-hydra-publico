import { hConfig } from './settings.js';
// Independently written bounded M3U/HLS adapter; no Xuper implementation or credentials.
import { H_PREMIUM_HOST, H_PREMIUM_ROOT, H_PREMIUM_M3U } from './premium-data.js';
import { hSecure } from './shield.js';
import { hText, hBytes, hError } from './util.js';
import { hTransport } from './network.js';
export function hPremiumUrl(raw) {
 const u=hSecure(raw);if(!u||u.hostname!==H_PREMIUM_HOST)return null;
 try{const path=decodeURIComponent(u.pathname);if(!path.startsWith('/hls/live/2015530/dwstream104/')||/[\\\x00-\x20\x7f]/.test(path))return null;return u.href;}catch{return null;}
}
export function hSelectPremiumM3u(text) {
 if(typeof text!=='string'||hBytes(text)>524288)throw hError('too_large','Lista demasiado grande.');
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/);if(lines.length>10000||lines[0].length>2048||!/^#EXTM3U(?:\s|$)/.test(lines[0].trim()))throw hError('schema','Lista M3U incompatible.');
 if(lines.some(x=>/^#EXT-X-/i.test(x.trim())))throw hError('schema','Se esperaba una lista de canales, no un manifiesto HLS.');
 let title='',blocked=false;const out=[];
 for(const raw of lines.slice(1)){
  const line=raw.trim();if(!line)continue;
  if(line.length>2048){blocked=true;continue;}
  if(line.startsWith('#EXTINF:')){title='';blocked=false;let quoted=false,comma=-1;for(let i=0;i<line.length;i++){if(line[i]==='"')quoted=!quoted;if(line[i]===','&&!quoted){comma=i;break;}}if(comma>=0)title=hText(line.slice(comma+1),100);continue;}
  if(line.startsWith('#')){if(/^#(?:EXTVLCOPT|KODIPROP|EXTHTTP|EXT-X-)/i.test(line))blocked=true;continue;}
  const u=hPremiumUrl(line);
  // Approval is by exact URL, never by a title a remote list can forge.
  if(!blocked&&title&&u===H_PREMIUM_ROOT&&!out.some(x=>x.url===u))out.push({ref:'premiumtv-dw-es',id:'premiumtv-dw-es',title:'DW Español',url:u,mime:'application/x-mpegURL',kind:'live',connector:'premiumtv',source:'PremiumTV · selección',genre:'Noticias',categories:['live'],aliases:[],summary:'Señal seleccionada de la lista usada por Xuper. No se importa la lista completa.',sourceUrl:'https://www.dw.com/es/',license:'Reproducción personal de señal pública; sin derechos de retransmisión atribuidos.'});
  title='';blocked=false;
 }
 return out;
}
export function hPremiumEnabled(){const rows=hConfig('authorizedHosts',[]);return Array.isArray(rows)&&rows.slice(0,20).some(x=>{const u=hSecure(x?.url);return u&&u.hostname===H_PREMIUM_HOST&&u.pathname==='/'&&typeof x.premium==='string'&&x.premium.trim().toUpperCase()==='ACTIVAR';});}
export function hPremiumItems(){return hPremiumEnabled()?hSelectPremiumM3u(H_PREMIUM_M3U):[];}
export function hParsePremiumHls(text,base=H_PREMIUM_ROOT){
 if(typeof text!=='string'||hBytes(text)>262144)throw hError('too_large','Manifiesto demasiado grande.');
 if(!hPremiumUrl(base))throw hError('security','Origen HLS no autorizado.');
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/);if(lines.length>2000||lines[0].trim()!=='#EXTM3U')throw hError('schema','La señal no devolvió HLS válido.');
 const uris=[];let variants=0;
 function add(raw){let url;try{url=new URL(raw,base).href;}catch{throw hError('security','Dirección HLS inválida.');}if(!hPremiumUrl(url))throw hError('security','La señal intenta salir de su origen autorizado.');uris.push(url);if(uris.length>200)throw hError('too_large','Demasiadas referencias HLS.');}
 for(const raw of lines.slice(1)){const line=raw.trim();if(!line)continue;if(line.length>2048)throw hError('too_large','Línea HLS demasiado larga.');
  if(/^#EXT-X-(?:SESSION-)?KEY:/i.test(line)){const methods=[...line.matchAll(/(?:^|[:,])METHOD=([^,]+)/gi)];if(methods.length!==1||methods[0][1].toUpperCase()!=='NONE')throw hError('security','Esta selección no admite claves ni DRM.');}
  if(line.startsWith('#EXT-X-STREAM-INF:'))variants++;
  if(line.startsWith('#')){if(line.startsWith('#EXT-X-DEFINE:')||line.includes('{$'))throw hError('security','Variables HLS no admitidas.');const refs=[...line.matchAll(/\bURI="([^"]+)"/gi)];if(refs.length!==[...line.matchAll(/\bURI=/gi)].length)throw hError('schema','Referencia HLS no admitida.');for(const m of refs)add(m[1]);}
  else {if(line.includes('{$'))throw hError('security','Variables HLS no admitidas.');add(line);}
 }
 if(!uris.length)throw hError('unavailable','La señal no publica referencias de reproducción.');
 return {kind:variants?'master':'media',variants,uris:[...new Set(uris)]};
}
export async function hPremiumStreams(item,budget){
 if(!hPremiumEnabled()||item.ref!=='premiumtv-dw-es'||item.url!==H_PREMIUM_ROOT)throw hError('security','Canal no autorizado.');
 const text=await hTransport().request(item.url,{hosts:[H_PREMIUM_HOST],json:false,text:true,retries:0,budget});hParsePremiumHls(text,item.url);
 // Preserve the master: selecting a bare variant could lose its subtitle groups.
 return [{url:item.url,mime:'application/x-mpegURL',label:'DW Español · HLS adaptativo'}];
}
