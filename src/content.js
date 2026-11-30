import { hCache } from './cache.js';
import { hTtl } from './settings.js';
import { hCollect, hDeduplicate, hFilter } from './fusion.js';
export const H_GROUPS = [
  ['open', 'Cine abierto', 'peliculas'], ['movies', 'Películas', 'peliculas'], ['series', 'Series y episodios', 'series'],
  ['anime', 'Anime', 'anime'], ['animation', 'Animación', 'infantil'], ['documentaries', 'Documentales', 'documentales'],
  ['classics', 'Cine clásico', 'peliculas'], ['retro', 'Retro', 'peliculas'], ['shorts', 'Cortometrajes', 'peliculas'],
  ['live', 'Televisión autorizada', 'otros'], ['sports', 'Deportes oficiales', 'deportes'], ['education', 'Educación', 'otros'], ['own', 'Mi videoteca', 'peliculas']
];
export const H_HOME_IDS = ['open', 'series', 'retro', 'own', 'live', 'anime', 'documentaries', 'sports', 'education'];
export function hCard(item) {
  if (item.sourceRefs?.length > 1) hCache.put('sources:' + item.ref, item.sourceRefs, hTtl());
  return { id: item.id, ref: item.ref, title: item.title, kind: item.kind,
    ...(item.year ? { year: item.year } : {}), ...(item.ids && Object.keys(item.ids).length ? { ids: item.ids } : {}),
    ...(item.poster ? { poster: item.poster } : {}), ...(item.backdrop ? { backdrop: item.backdrop } : {}),
    ...(item.originalTitle ? { originalTitle: item.originalTitle } : {}), ...(item.runtimeMinutes ? { runtimeMinutes: item.runtimeMinutes } : {}),
    overview: (item.summary || '').slice(0, 1500), genres: [item.genre || 'Otros'], badges: [item.source || 'Autorizado'] };
}
export function hPage(items, cursor) {
  const start = typeof cursor === 'string' && /^\d{1,5}$/.test(cursor) ? Number(cursor) : 0;
  return { items: items.slice(start, start + 12).map(hCard), ...(start + 12 < items.length ? { next: String(start + 12) } : {}) };
}
export async function hAllRows(budget) {
  const items = hDeduplicate(await hCollect(budget));
  return H_GROUPS.map(([id, title, genre]) => ({ id, ref: id, title, genre, items: hFilter(items, id).slice(0, 12).map(hCard) })).filter(x => x.items.length);
}
export async function hHome(budget) { return (await hAllRows(budget)).filter(x => H_HOME_IDS.includes(x.id)); }
