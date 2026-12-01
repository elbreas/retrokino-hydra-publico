// Persistent bounded circuit breaker; no URLs, titles, account or device identifiers.
import { hError } from './util.js';
import { hStorageGet, hStorageSet } from './cache.js';
export class HydraHealth {
  constructor({ now = () => Date.now(), restore = null, persist = () => {} } = {}) { this.now = now; this.persist = persist; this.states = new Map();
    for (const id of ['blender', 'personal', 'catalog', 'nasa', 'premiumtv', 'nuvio-sports', 'cncverse']) { const s = restore?.[id]; if (s && typeof s === 'object' && Number.isFinite(s.failures) && Number.isFinite(s.openUntil)) this.states.set(id, { failures: Math.min(20, Math.max(0, s.failures)), openUntil: Math.min(this.now() + 300000, Math.max(0, s.openUntil)), quarantine: s.quarantine === true, disabled: s.disabled === true, calls: 0, latencyMs: 0, code: '', playbackFailures: Number.isInteger(s.playbackFailures)?Math.min(20,Math.max(0,s.playbackFailures)):0, playbackStarts:0 }); }
  }
  state(id) { if (!this.states.has(id)) this.states.set(id, { failures: 0, openUntil: 0, quarantine: false, disabled: false, calls: 0, latencyMs: 0, code: '', playbackFailures:0, playbackStarts:0 }); return this.states.get(id); }
  save() { this.persist(Object.fromEntries([...this.states].map(([id, s]) => [id, { failures: s.failures, openUntil: s.openUntil, quarantine: s.quarantine, disabled: s.disabled, playbackFailures:s.playbackFailures }]))); }
  before(id) {
    const s = this.state(id);
    if (s.disabled) throw hError('disabled', 'La fuente está desactivada.');
    if (s.quarantine) throw hError('quarantine', 'La fuente está en cuarentena. Revisa su configuración.');
    if (s.openUntil > this.now() || s.probing) throw hError('circuit_open', 'La fuente está en pausa por errores recientes.');
    if (s.openUntil) s.probing = true;
  }
  success(id, ms) { const s = this.state(id); s.calls++; s.latencyMs = Math.round(s.calls === 1 ? ms : s.latencyMs * 0.75 + ms * 0.25); s.failures = 0; s.openUntil = 0; s.probing = false; s.code = s.playbackFailures?'playback':''; this.save(); }
  playbackSuccess(id) { const s=this.state(id);s.playbackStarts=Math.min(999,s.playbackStarts+1);s.playbackFailures=0;if(s.code==='playback')s.code='';this.save(); }
  failure(id, code, ms = 0) {
    if(code==='playback'){const s=this.state(id);s.playbackFailures=Math.min(20,s.playbackFailures+1);s.code=code;this.save();return;}
    const s = this.state(id); s.calls++; s.latencyMs = Math.round(ms); s.probing = false; s.failures = Math.min(20, s.failures + 1); s.code = code;
    if (code === 'security') s.quarantine = true;
    if (s.failures >= 3 || code === 'rate_limited') s.openUntil = this.now() + Math.min(300000, 15000 * 2 ** Math.min(5, Math.max(0, s.failures - 3)));
    this.save();
  }
  reset(id) { this.states.delete(id); this.state(id); this.save(); }
  disable(id, value) { this.state(id).disabled = value; this.save(); }
  report(id, enabled = true, experimental = false) {
    const s = this.state(id);
    const status = !enabled || s.disabled ? 'Desactivado manualmente' : s.quarantine ? 'En cuarentena' : s.openUntil > this.now() ? 'Fuera de servicio' : s.failures >= 2 ? 'Inestable' : s.failures || s.playbackFailures || s.latencyMs > 2500 ? 'Degradado' : experimental ? 'Experimental' : 'Operativo';
    return { id, status, measured: s.calls > 0, calls: s.calls, failures: s.failures, latencyMs: s.latencyMs, code: s.code, playback:{starts:s.playbackStarts,failures:s.playbackFailures} };
  }
}
let hHealthInstance;
export function hHealth() { return hHealthInstance ||= new HydraHealth({ restore: hStorageGet('health'), persist: value => hStorageSet('health', value) }); }
