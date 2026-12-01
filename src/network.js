// Native timeouts own transport cancellation. No Promise.race pretends to cancel requests.
import { hError, hBytes } from './util.js';
import { hAdmit, hAssertTree } from './shield.js';
import { hConcurrency } from './settings.js';
export class HydraBudget {
  constructor({ now = () => Date.now(), durationMs = 12000, maxRequests = 12, valid = () => true } = {}) { this.now = now; this.until = now() + durationMs; this.maxRequests = maxRequests; this.requests = 0; this.valid = valid; }
  remaining() { return Math.max(0, this.until - this.now()); }
  check() { if (!this.valid()) throw hError('config', 'La configuración cambió. Repite la operación.'); if (this.remaining() < 1 || this.requests >= this.maxRequests) throw hError('budget', 'Se alcanzó el límite de esta operación. Prueba de nuevo.'); }
  start() { this.check(); this.requests++; return Math.max(1, Math.min(3000, Math.floor(this.remaining()))); }
}
export class HydraTransport {
  constructor({ fetcher, sleep = async () => {}, limit = 2, perHost = 2, maxQueue = 32 } = {}) {
    this.fetcher = fetcher; this.sleep = sleep; this.limit = limit; this.perHost = Math.min(limit, perHost); this.maxQueue = maxQueue;
    this.active = 0; this.queue = []; this.hosts = new Map();
  }
  pump() {
    while (this.active < this.limit) {
      const i = this.queue.findIndex(x => (this.hosts.get(x.host) || 0) < this.perHost);
      if (i < 0) break;
      const task = this.queue.splice(i, 1)[0];
      try { task.budget.check(); } catch (e) { task.reject(e); continue; }
      this.active++; this.hosts.set(task.host, (this.hosts.get(task.host) || 0) + 1);
      Promise.resolve().then(task.fn).then(value => { this.release(task.host); task.resolve(value); }, error => { this.release(task.host); task.reject(error); });
    }
  }
  release(host) {
    this.active--; const count = this.hosts.get(host) - 1;
    if (count) this.hosts.set(host, count); else this.hosts.delete(host);
    this.pump();
  }
  stats() { return { active: this.active, queued: this.queue.length, limit: this.limit, perHostLimit: this.perHost, queueLimit: this.maxQueue }; }
  slot(host, budget, fn) {
    budget.check();
    if (this.queue.length >= this.maxQueue) throw hError('busy', 'Hay demasiadas peticiones pendientes. Prueba de nuevo.');
    return new Promise((resolve, reject) => { this.queue.push({ host, budget, fn, resolve, reject }); this.pump(); });
  }
  async request(raw, { hosts, method = 'GET', json = true, text = false, maxChars = 262144, retries = 1, budget = new HydraBudget() } = {}) {
    const url = hAdmit(raw, hosts, { query: true });
    return this.slot(new URL(url).hostname, budget, async () => {
      for (let attempt = 0; ; attempt++) {
        try {
          const timeoutMs = budget.start();
          const r = await this.fetcher(url, { method, cookies: false, redirect: 'manual', timeoutMs, maxBytes: json || text ? 524288 : 1024, headers: { Accept: json ? 'application/json' : '*/*' } });
          if (!budget.valid()) throw hError('config', 'La configuración cambió. Repite la operación.');
          if (r.url && hAdmit(r.url, hosts, { query: true }) !== url) throw hError('security', 'La fuente cambió de dirección inesperadamente.');
          if (r.status >= 300 && r.status < 400) throw hError('security', 'La fuente intentó redirigir la petición.');
          if (!r.ok) {
            const code = r.status === 429 ? 'rate_limited' : r.status === 403 ? 'http_403' : r.status === 404 ? 'http_404' : r.status === 410 ? 'http_410' : r.status >= 500 ? 'http_500' : 'unavailable';
            throw hError(code, 'La fuente no está disponible en este momento.');
          }
          if (!json) {
            if (!text) return r;
            if(r.truncated===true)throw hError('too_large','La fuente devolvió texto incompleto.');
            if(typeof r.text!=='function')throw hError('schema','La fuente no devolvió texto.');
            const body=await r.text();if(typeof body!=='string'||body.length>maxChars||hBytes(body)>524288)throw hError('too_large','Texto demasiado grande.');
            return body;
          }
          if (r.truncated === true) throw hError('too_large', 'La fuente devolvió una respuesta incompleta por su tamaño.');
          const length = Number(r.headers?.['content-length']);
          if (Number.isFinite(length) && length > 524288) throw hError('too_large', 'La respuesta supera el límite del catálogo.');
          let value;
          if (typeof r.text === 'function') {
            const body = await r.text(); if (body.length > maxChars || hBytes(body) > 524288) throw hError('too_large', 'La respuesta supera el límite del catálogo.');
            try { value = JSON.parse(body); } catch { throw hError('invalid_json', 'La fuente devolvió datos JSON inválidos.'); }
          } else {
            try { value = await r.json(); } catch { throw hError('invalid_json', 'La fuente devolvió datos JSON inválidos.'); }
            if (hBytes(value) > 524288) throw hError('too_large', 'La respuesta supera el límite del catálogo.');
          }
          hAssertTree(value); return value;
        } catch (e) {
          const code = e?.code || 'network';
          if (attempt < Math.min(1, retries) && ['network', 'timeout', 'http_500'].includes(code)) {
            const delay = 200 * 2 ** attempt;
            budget.check(); if (budget.remaining() <= delay) throw hError('budget', 'Se alcanzó el límite de esta operación. Prueba de nuevo.');
            await this.sleep(delay); continue;
          }
          if (['budget', 'busy', 'config', 'security', 'too_large', 'invalid_json', 'http_403', 'http_404', 'http_410', 'http_500', 'rate_limited'].includes(code)) throw e;
          if (e?.code === 'timeout') throw hError('timeout', 'La fuente tardó demasiado en responder.');
          throw hError('network', 'No se pudo contactar a la fuente.');
        }
      }
    });
  }
}
let hTransportInstance;
export function hTransport() {
  const limit = hConcurrency();
  if (!hTransportInstance || (hTransportInstance.limit !== limit && !hTransportInstance.active && !hTransportInstance.queue.length)) hTransportInstance = new HydraTransport({ fetcher: (url, options) => kino.fetch(url, options), sleep: async ms => { if (typeof kino.sleep === 'function') await kino.sleep(ms); }, limit });
  return hTransportInstance;
}
