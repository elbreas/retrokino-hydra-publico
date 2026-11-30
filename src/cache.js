// Bounded local LRU cache. Private source URLs and searches stay in sandbox memory only.
import { hBytes, hKey } from './util.js';
export class HydraCache {
  constructor({ maxBytes = 262144, maxEntries = 40, now = () => Date.now() } = {}) { this.maxBytes = maxBytes; this.maxEntries = maxEntries; this.now = now; this.entries = new Map(); this.bytes = 0; this.pending = new Map(); this.epoch = 0; }
  get(key) {
    const e = this.entries.get(key); if (!e) return undefined;
    if (e.until <= this.now()) { this.drop(key); return undefined; }
    this.entries.delete(key); this.entries.set(key, e); return JSON.parse(e.text);
  }
  drop(key) { const e = this.entries.get(key); if (e) { this.bytes -= e.bytes; this.entries.delete(key); } }
  put(key, value, ttlMs) {
    this.drop(key); this.prune();
    if (!ttlMs) return;
    const text = JSON.stringify(value), bytes = hBytes(text) + hBytes(key) + 64;
    if (bytes > this.maxBytes * 0.75) return;
    while (this.entries.size && (this.bytes + bytes > this.maxBytes || this.entries.size >= this.maxEntries)) this.drop(this.entries.keys().next().value);
    this.entries.set(key, { text, bytes, until: this.now() + ttlMs }); this.bytes += bytes;
  }
  prune() { for (const [key, value] of this.entries) if (value.until <= this.now()) this.drop(key); }
  clear() { this.epoch++; this.entries.clear(); this.pending.clear(); this.bytes = 0; }
  async once(key, ttl, load) {
    const snapshot = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
    const cached = this.get(key); if (cached !== undefined) return cached;
    if (this.pending.has(key)) return snapshot(await this.pending.get(key));
    const epoch = this.epoch;
    const p = Promise.resolve().then(load).then(value => { if (epoch === this.epoch) this.put(key, value, ttl); return value; });
    this.pending.set(key, p);
    try { return snapshot(await p); } finally { if (this.pending.get(key) === p) this.pending.delete(key); }
  }
  stats() { this.prune(); return { entries: this.entries.size, bytes: this.bytes, limitBytes: this.maxBytes, pending: this.pending.size }; }
}
export const hCache = new HydraCache();
export function hStorageGet(key) { try { return JSON.parse(kino.storage.get('hydra:' + key) || 'null'); } catch { return null; } }
export function hStorageSet(key, value) { try { const text = JSON.stringify(value); if (hBytes(text) > 16384) return false; kino.storage.set('hydra:' + key, text); return true; } catch { return false; } }
export function hCacheKey(prefix, value) { return prefix + ':' + hKey(JSON.stringify(value)); }
