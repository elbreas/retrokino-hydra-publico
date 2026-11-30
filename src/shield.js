// All external URL admission belongs here; DNS and native playback remain Kino-owned.
import { hError } from './util.js';
export const H_FIXED_HOSTS = ['video.blender.org', 'upload.wikimedia.org'];
export function hSecure(raw, { query = false } = {}) {
  if (typeof raw !== 'string' || raw.length > 2048 || !/^https:\/\//i.test(raw) || /[\x00-\x20\x7f\\]/.test(raw)) return null;
  try {
    const u = new URL(raw), host = u.hostname.toLowerCase();
    if (u.protocol !== 'https:' || u.username || u.password || u.hash || u.port || (!query && u.search)) return null;
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(host) || host.length > 253) return null;
    if (/\.(?:localhost|local|internal|lan|home|test|invalid|example)$/.test(host) || host.endsWith('.home.arpa') || host.endsWith('.onion')) return null;
    return u;
  } catch { return null; }
}
export function hAdmit(raw, hosts, options) {
  const u = hSecure(raw, options);
  if (!u || !hosts.includes(u.hostname)) throw hError('security', 'La fuente contiene una dirección no autorizada.');
  return u.href;
}
export function hOfficial(raw) { try { return hAdmit(raw, H_FIXED_HOSTS, { query: true }); } catch { return null; } }
export function hMime(raw) {
  const path = hSecure(raw)?.pathname.toLowerCase() || '';
  return path.endsWith('.m3u8') ? 'application/x-mpegURL' : path.endsWith('.webm') ? 'video/webm' : path.endsWith('.mp4') ? 'video/mp4' : null;
}
export function hTrackUrl(raw, hosts, extensions) {
  try { const safe = hAdmit(raw, hosts); return extensions.some(x => new URL(safe).pathname.toLowerCase().endsWith(x)) ? safe : null; } catch { return null; }
}
export function hAssertTree(value, depth = 0) {
  if (depth > 12) throw hError('security', 'La fuente contiene datos demasiado anidados.');
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length > 1000) throw hError('too_large', 'La respuesta contiene demasiados elementos.');
    for (const key of keys) {
      if (['__proto__', 'constructor', 'prototype'].includes(key)) throw hError('security', 'La fuente contiene claves no permitidas.');
      hAssertTree(value[key], depth + 1);
    }
  }
}
