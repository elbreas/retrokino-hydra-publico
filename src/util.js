// Shared bounded primitives. No network or persistent writes at module load.
export const VERSION = '0.6.4';
export const API = 19;
export function hText(value, max = 200) {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value).replace(/[\x00-\x1f\x7f]/g, ' ').trim().slice(0, max) : '';
}
export function hFold(value) {
  return hText(value, 300).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export function hKey(value) {
  let a = 2166136261, b = 2246822519;
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 3266489917);
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
export function hError(code, userMessage) {
  const e = new Error(userMessage); e.code = code; e.userMessage = userMessage; return e;
}
export function hBytes(value) { return new TextEncoder().encode(typeof value === 'string' ? value : JSON.stringify(value)).length; }
export function hIds(input) {
  const out = {};
  if (/^tt\d{5,12}$/.test(input?.imdb || '')) out.imdb = input.imdb;
  const n = Number(input?.tmdb); if (Number.isInteger(n) && n > 0 && n <= 2147483647) out.tmdb = n;
  return out;
}
export function hNumber(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : undefined;
}
export function hLang(value) {
  return typeof value === 'string' && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/.test(value) ? value : 'und';
}
export function hContentRef(value) { return typeof value==='string'&&/^copy:[a-z0-9._~-]{1,80}:[a-f0-9]{16}$/.test(value)?value.split(':')[1]:value; }
export async function hPool(items, limit, fn) {
  const result = new Array(items.length); let index = 0, failed = false;
  const workers = await Promise.allSettled(Array.from({ length: Math.min(Math.max(1, limit), items.length) }, async () => {
    while (!failed && index < items.length) {
      const i = index++;
      try { result[i] = await fn(items[i], i); } catch (e) { failed = true; throw e; }
    }
  }));
  const failure = workers.find(x => x.status === 'rejected');
  if (failure) throw failure.reason;
  return result;
}
