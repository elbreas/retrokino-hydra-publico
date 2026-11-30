import { hFold, hPool } from './util.js';
import { hConnectorList } from './connectors.js';
import { hConcurrency } from './settings.js';
export function hDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max || a.length > 80 || b.length > 80) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(row[j - 1] + 1, prev[j] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...row) > max) return max + 1; prev = row;
  }
  return prev[b.length];
}
export function hSearchScore(item, query) {
  const terms = [query.q, query.originalTitle, ...(Array.isArray(query.altTitles) ? query.altTitles.slice(0, 5) : [])].map(hFold).filter(Boolean);
  const titles = [item.title, item.originalTitle, ...(item.aliases || [])].map(hFold).filter(Boolean);
  const hay = hFold([item.title, item.year, item.genre, item.director, ...(item.aliases || [])].join(' '));
  return Math.max(0, ...terms.map(term => titles.includes(term) ? 100 : titles.some(t => t.includes(term)) ? 70 : term.split(' ').every(t => hay.includes(t)) ? 40 : term.length >= 4 && titles.some(t => hDistance(t, term, term.length < 8 ? 1 : 2) <= (term.length < 8 ? 1 : 2)) ? 20 : 0));
}
export function hDeduplicate(items) {
  const groups = [], keys = new Map(), identity = x => ['imdb', 'tmdb'].some(k => x.ids?.[k]);
  // Identity-bearing entries first: a loose item cannot choose the first of two remakes.
  const ordered = items.map((item, index) => ({ item, index })).sort((a, b) => Number(identity(b.item)) - Number(identity(a.item)) || a.index - b.index);
  for (const { item, index } of ordered) {
    const suffix = ':' + item.kind + ':' + (item.edition || '') + (item.kind === 'episode' ? ':' + item.season + ':' + item.number : '');
    const strong = ['imdb', 'tmdb'].filter(k => item.ids?.[k]).map(k => k + ':' + item.ids[k] + suffix);
    const candidates = [...strong, item.year ? 'title:' + hFold(item.title) + ':' + item.year + suffix : 'ref:' + item.ref + suffix];
    const compatible = g => !(g.year && item.year && String(g.year) !== String(item.year)) && !['imdb', 'tmdb'].some(k => g.ids[k] && item.ids?.[k] && g.ids[k] !== item.ids[k]);
    const matches = list => [...new Set(list.flatMap(k => [...(keys.get(k) || [])]))].filter(i => compatible(groups[i]));
    const exact = matches(strong), possible = exact.length ? exact : matches(candidates);
    let match = possible.length === 1 ? possible[0] : undefined;
    if (match === undefined) { match = groups.length; groups.push({ primary: { ...item }, first: index, refs: [], ids: {}, categories: [], year: item.year }); }
    const g = groups[match];
    if (index < g.first) { g.primary = { ...item }; g.first = index; }
    g.ids = { ...g.ids, ...item.ids }; g.year ||= item.year; g.refs.push({ ref: item.ref, index });
    g.categories = [...new Set([...g.categories, ...(item.categories || [])])];
    for (const key of candidates) { if (!keys.has(key)) keys.set(key, new Set()); keys.get(key).add(match); }
  }
  return groups.sort((a, b) => a.first - b.first).map(g => ({ ...g.primary, ...(g.year ? { year: g.year } : {}), ...(Object.keys(g.ids).length ? { ids: g.ids } : {}), categories: g.categories, sourceRefs: [...new Set(g.refs.sort((a, b) => a.index - b.index).map(x => x.ref))].slice(0, 9) }));
}
export async function hCollect(budget) {
  const results = await hPool(hConnectorList(budget), hConcurrency(), async connector => {
    try { return await connector.load(); } catch { return []; }
  });
  return results.flat().slice(0, 400);
}
export function hFilter(items, ref) {
  if (ref === 'all' || !ref) return items.filter(x => x.kind !== 'live');
  if (ref === 'open') return items.filter(x => x.connector === 'blender');
  if (ref === 'own') return items.filter(x => x.connector === 'personal' && x.kind !== 'live');
  if (ref === 'movies') return items.filter(x => x.kind === 'movie');
  if (ref === 'series') return items.filter(x => x.kind === 'series');
  if (ref === 'live') return items.filter(x => x.kind === 'live');
  return items.filter(x => x.categories?.includes(ref));
}
export function hRank(items, query) {
  return hDeduplicate(items).filter(x => !query.type || query.type === 'any' || x.kind === query.type).map(x => ({ x, score: hSearchScore(x, query) })).filter(v => v.score > 0).sort((a, b) => b.score - a.score || (a.x.title < b.x.title ? -1 : a.x.title > b.x.title ? 1 : 0)).map(v => v.x);
}
