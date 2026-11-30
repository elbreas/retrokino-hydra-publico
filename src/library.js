// Only Hydra references, never URLs, user identifiers or other plugins' history.
import { hStorageGet, hStorageSet } from './cache.js';
import { hError } from './util.js';
const H_REF = /^(?:[a-z][a-z0-9-]{0,79}|cat-[a-f0-9]{16}|own-[a-f0-9]{16}|live-[a-f0-9]{16})$/;
export function hValidRef(ref) { return typeof ref === 'string' && H_REF.test(ref); }
export function hLibrary() {
  const raw = hStorageGet('library');
  const clean = (rows, max) => [...new Set((Array.isArray(rows) ? rows.slice(0,max*2) : []).filter(hValidRef))].slice(0, max);
  return { favorites: clean(raw?.favorites, 80), recent: clean(raw?.recent, 24) };
}
export function hFavorite(ref) {
  if (!hValidRef(ref)) return false;
  const lib = hLibrary(), exists = lib.favorites.includes(ref);
  lib.favorites = exists ? lib.favorites.filter(x => x !== ref) : [ref, ...lib.favorites].slice(0, 80);
  if (!hStorageSet('library', lib)) throw hError('config','No se pudo guardar el favorito en este dispositivo.'); return !exists;
}
export function hRemember(ref) {
  if (!hValidRef(ref)) return;
  const lib = hLibrary(); lib.recent = [ref, ...lib.recent.filter(x => x !== ref)].slice(0, 24); hStorageSet('library', lib);
}
export function hClearRecent() { const lib = hLibrary(); lib.recent = []; if (!hStorageSet('library', lib)) throw hError('config','No se pudieron borrar los recientes.'); }
