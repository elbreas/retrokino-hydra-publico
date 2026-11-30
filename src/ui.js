import { hContextNow } from './context.js';
import { hText, VERSION } from './util.js';
import { hFindCached } from './connectors.js';
import { hCineInfo } from './cineinfo.js';
import { hTechnical } from './vision.js';
import { hDiagnosticReport } from './diagnostics.js';
export async function hPanel(ctx) {
  const tab = ['info', 'technical', 'health'].includes(ctx?.tab) ? ctx.tab : 'info';
  const frame = { title: hText(ctx?.title, 60) || 'Hydra', accent: '#00796B', tabs: [{ id: 'info', label: 'CineInfo' }, { id: 'technical', label: 'Técnica' }, { id: 'health', label: 'Fuentes' }], tab, elements: [] };
  if (tab === 'technical') {
    frame.elements = [{ type: 'section', title: 'Datos del reproductor', text: hTechnical(ctx?.stats) }, { type: 'text', text: 'HDR, Dolby Vision y pistas solo se confirman cuando el reproductor o una fuente fiable los informa.' }]; return frame;
  }
  if (tab === 'health') {
    const report = hDiagnosticReport();
    frame.elements = [{ type: 'status', text: 'Hydra ' + VERSION + ' · alpha' }, ...report.connectors.map(x => ({ type: 'section', title: x.id, text: x.status + (x.measured ? ' · ' + x.latencyMs + ' ms en la última medición agregada' : ' · sin medición de red') })), { type: 'text', text: 'Red local: ' + report.network.active + '/' + report.network.limit + ' solicitudes activas · ' + report.network.queued + ' en cola.' }, { type: 'text', text: 'El estado del conector y la reproducción real son verificaciones distintas.' }]; return frame;
  }
  const item = hFindCached(ctx?.ref);
  if (!item) { frame.elements = [{ type: 'status', text: 'Información no disponible para este contenido.' }]; return frame; }
  // Panel is local: details() performs optional network enrichment; panel reads only its cached result.
  const meta = await hCineInfo({ ...item, panelLocal: true });
  if(item.connector==='nasa') frame.elements.push({type:'section',title:'Fuente: NASA',text:'Publicación oficial para uso informativo. NASA no patrocina Hydra. Fecha de publicación no equivale a año de estreno.'});
  frame.elements.push({ type: 'section', title: 'Sobre la obra', text: hText(meta.overview || item.summary || 'Sin sinopsis disponible.', 1000) });
  if (meta.directors?.length) frame.elements.push({ type: 'text', text: 'Dirección: ' + meta.directors.join(', ') });
  if (meta.runtimeMinutes) frame.elements.push({ type: 'text', text: 'Duración: ' + meta.runtimeMinutes + ' min' });
  if (meta.cast?.length) {
    frame.elements.push({ type: 'section', title: 'Reparto de la obra', text: 'Estos créditos no identifican quién aparece en el minuto actual.' });
    for (const actor of meta.cast.slice(0, 6)) frame.elements.push({ type: 'card', title: actor.name, children: [...(actor.photo ? [{ type: 'image', url: actor.photo, aspect: '1:1', alt: actor.name }] : []), { type: 'text', text: actor.character || 'Personaje no informado' }] });
  }
  const info=item.cineInfo;
  if(info) {
    frame.elements.push({type:'section',title:'Créditos aportados por la fuente',text:'Procedencia: '+info.sourceUrl+' · No verificados de forma independiente.'});
    for(const actor of info.cast.slice(0,8)) frame.elements.push({type:'section',title:actor.name,text:actor.character||'Personaje no informado'});
    for(const song of info.music.slice(0,8)) frame.elements.push({type:'section',title:'Música: '+song.title,text:song.artist||'Artista no informado'});
    const now=hContextNow(info,ctx?.positionMs,item);
    if(now.length) frame.elements.push({type:'section',title:'En este intervalo · según la fuente',text:now.join(' · ')});
    else frame.elements.push({type:'text',text:'Sin información temporal confirmada para este intervalo.'});
  }
  frame.elements.push({ type: 'button', key: 'showDiagnostics', label: 'Estado local de Hydra' });
  return frame;
}
