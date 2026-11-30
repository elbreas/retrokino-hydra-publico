import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { HydraCache, hCache } from '../src/cache.js';
import { HydraHealth, hHealth } from '../src/health.js';
import { HydraTransport } from '../src/network.js';
import { hSecure, hAdmit, hAssertTree } from '../src/shield.js';
import { hDeduplicate, hDistance, hRank } from '../src/fusion.js';
import { hTracks } from '../src/tracks.js';
import { hVision, hTechnical } from '../src/vision.js';
import { hSanitizeMeta } from '../src/cineinfo.js';
import { hParseCatalog } from '../src/connectors.js';
import { hDiagnosticReport, hLog } from '../src/diagnostics.js';
import * as plugin from '../plugin.js';
let values, requests, fixture, store;
const film = (id = 'film', extra = {}) => ({ id, title: 'Authorized Film', year: '2020', kind: 'movie', license: 'CC-BY-4.0', sourceUrl: 'https://studio.example.org/film', streams: [{ url: 'https://media.example.org/film.mp4' }], ...extra });
beforeEach(async () => {
  values = {}; requests = []; store = new Map(); fixture = { schemaVersion: 1, items: [film()] };
  globalThis.kino = { config: { get: key => values[key] }, storage: { get: key => store.get(key), set: (key, value) => store.set(key, value) }, sleep: async () => {}, fetch: async (url, options) => { requests.push({ url, options }); return { ok: true, status: 200, url, text: () => JSON.stringify(fixture), headers: {} }; } };
  hCache.clear(); for (const id of ['blender', 'personal', 'catalog']) hHealth().reset(id); await plugin.action('resetConnectors'); await plugin.action('clearLogs');
});
function enableCatalog() { values.catalogUrl = 'https://catalog.example.org/hydra.json'; values.authorizedHosts = [{ url: 'https://media.example.org/' }]; }

test('cache TTL, LRU bytes and entry caps are enforced', () => {
  let now = 0; const c = new HydraCache({ maxBytes: 1024, maxEntries: 2, now: () => now });
  c.put('a', 'alpha', 10); c.put('b', 'beta', 100); assert.equal(c.get('a'), 'alpha'); c.put('c', 'gamma', 100);
  assert.equal(c.get('b'), undefined); now = 11; assert.equal(c.get('a'), undefined); assert.ok(c.stats().bytes <= 1024);
  c.put('huge', 'x'.repeat(900), 100); assert.equal(c.get('huge'), undefined);
});
test('cache single-flight coalesces concurrent reads', async () => {
  const c = new HydraCache(); let loads = 0;
  const [a, b] = await Promise.all([c.once('x', 1000, async () => { loads++; return { v: 1 }; }), c.once('x', 1000, () => { throw Error('duplicate'); })]);
  assert.deepEqual(a, b); assert.equal(loads, 1); assert.equal(c.stats().pending, 0);
});
test('cache failures release pending ownership and can retry', async () => {
  const c = new HydraCache(); await assert.rejects(c.once('x', 1000, () => { throw Error('offline'); }));
  assert.equal(await c.once('x', 1000, () => 42), 42); assert.equal(c.stats().pending, 0);
});
test('invalidated in-flight cache cannot resurrect old results', async () => {
  const c = new HydraCache(); let finish; const p = c.once('x', 1000, () => new Promise(r => { finish = r; }));
  await Promise.resolve(); c.clear(); finish('old'); await p; assert.equal(c.get('x'), undefined);
});
test('cache returns detached snapshots', () => { const c = new HydraCache(); c.put('x', { v: 1 }, 1000); c.get('x').v = 9; assert.equal(c.get('x').v, 1); });
test('zero TTL retains no values', async () => { const c = new HydraCache(); await c.once('x', 0, () => 3); assert.equal(c.stats().entries, 0); });
test('circuit transitions degraded -> unstable -> open -> half-open -> operative', () => {
  let now = 0; const health = new HydraHealth({ now: () => now });
  health.failure('catalog', 'network'); assert.equal(health.report('catalog').status, 'Degradado');
  health.failure('catalog', 'network'); assert.equal(health.report('catalog').status, 'Inestable');
  health.failure('catalog', 'network'); assert.throws(() => health.before('catalog'), { code: 'circuit_open' });
  now = 15001; health.before('catalog'); assert.throws(() => health.before('catalog'), { code: 'circuit_open' });
  health.success('catalog', 90); health.before('catalog'); assert.equal(health.report('catalog').status, 'Operativo');
});
test('security anomaly quarantines until explicit reset', () => { const h = new HydraHealth(); h.failure('catalog', 'security'); assert.throws(() => h.before('catalog'), { code: 'quarantine' }); h.reset('catalog'); h.before('catalog'); });
test('manual disabling, experimental and 429 states are represented', () => { const h = new HydraHealth(); assert.equal(h.report('catalog', true, true).status, 'Experimental'); h.disable('catalog', true); assert.throws(() => h.before('catalog'), { code: 'disabled' }); h.reset('catalog'); h.failure('catalog', 'rate_limited'); assert.equal(h.report('catalog').status, 'Fuera de servicio'); });
test('breaker snapshot survives sandbox recreation', () => { let saved; const h = new HydraHealth({ persist: x => { saved = x; } }); h.failure('catalog', 'security'); const next = new HydraHealth({ restore: saved }); assert.throws(() => next.before('catalog'), { code: 'quarantine' }); });

for (const url of ['http://example.org/a.mp4', 'file:///tmp/a', 'javascript:alert(1)', 'https://127.0.0.1/a', 'https://0x7f000001/a', 'https://[::1]/a', 'https://host.local/a', 'https://x.home.arpa/a', 'https://a..org/a', 'https://-a.org/a', 'https://user:password@example.org/a', 'https://example.org/a?token=x', 'https://example.org:8080/a', 'https://example.org/a#b', 'https://example.org\\@other.org/a']) {
  test('shield rejects ' + url, () => assert.equal(hSecure(url), null));
}
test('explicit domain allowlist defeats suffix spoofing', () => { assert.throws(() => hAdmit('https://media.example.org.evil.org/a.mp4', ['media.example.org']), { code: 'security' }); });
test('prototype injection and nesting bombs fail closed', () => { assert.throws(() => hAssertTree(JSON.parse('{"__proto__":{"pwn":1}}')), { code: 'security' }); let data = {}; for (let i = 0; i < 14; i++) data = { data }; assert.throws(() => hAssertTree(data), { code: 'security' }); });

for (const status of [403, 404, 429, 500]) test('HTTP ' + status + ' retry policy', async () => {
  let calls = 0, sleeps = [];
  const t = new HydraTransport({ fetcher: async () => { calls++; return { ok: false, status }; }, sleep: async x => sleeps.push(x) });
  await assert.rejects(t.request('https://media.example.org/data', { hosts: ['media.example.org'] }));
  assert.equal(calls, status === 500 ? 2 : 1); assert.equal(sleeps.length, status === 500 ? 1 : 0);
});
test('invalid JSON is not retried', async () => { let calls = 0; const t = new HydraTransport({ fetcher: async () => { calls++; return { ok: true, text: () => '{bad' }; } }); await assert.rejects(t.request('https://media.example.org/data', { hosts: ['media.example.org'] }), { code: 'invalid_json' }); assert.equal(calls, 1); });
test('native truncation cannot admit a valid JSON prefix as a complete catalog', async () => {
  let calls=0,parsed=0;const t=new HydraTransport({fetcher:async()=>{calls++;return {ok:true,status:200,truncated:true,text:()=>{parsed++;return '{}';}};}});
  await assert.rejects(t.request('https://media.example.org/data',{hosts:['media.example.org']}),{code:'too_large'});assert.equal(calls,1);assert.equal(parsed,0);
});
test('native body caps are passed to Kino for both metadata and stream checks', async () => {
  const caps=[];const t=new HydraTransport({fetcher:async(url,options)=>{caps.push(options.maxBytes);return {ok:true,status:200,text:()=> '{}'};}});
  await t.request('https://media.example.org/data',{hosts:['media.example.org']});await t.request('https://media.example.org/film.mp4',{hosts:['media.example.org'],json:false,method:'HEAD'});assert.deepEqual(caps,[524288,1024]);
});
test('untrusted redirected final URL fails closed', async () => { const t = new HydraTransport({ fetcher: async () => ({ ok: true, url: 'https://evil.org/data' }) }); await assert.rejects(t.request('https://media.example.org/data', { hosts: ['media.example.org'] }), { code: 'security' }); });
test('manual redirect on same host is rejected, never followed by JS', async () => { const t = new HydraTransport({ fetcher: async () => ({ ok: false, status: 302 }) }); await assert.rejects(t.request('https://media.example.org/data', { hosts: ['media.example.org'] }), { code: 'security' }); });
test('oversized content-length and body fail before parsing', async () => {
  for (const r of [{ ok: true, headers: { 'content-length': '900000' }, text: () => '{}' }, { ok: true, text: () => 'x'.repeat(262145) }]) { const t = new HydraTransport({ fetcher: async () => r }); await assert.rejects(t.request('https://media.example.org/data', { hosts: ['media.example.org'] }), { code: 'too_large' }); }
});
test('slow requests use native timeouts and a bounded retry', async () => {
  let calls = 0; const t = new HydraTransport({ fetcher: async (url, options) => { calls++; assert.equal(options.timeoutMs, 3000); throw Object.assign(Error('private URL'), { code: 'timeout' }); } });
  await assert.rejects(t.request('https://media.example.org/data', { hosts: ['media.example.org'] }), e => e.code === 'timeout' && !e.message.includes('private')); assert.equal(calls, 2);
});
test('transport semaphore caps active operations and drains every promise', async () => {
  let active = 0, peak = 0;
  const t = new HydraTransport({ limit: 2, fetcher: async () => { active++; peak = Math.max(peak, active); await new Promise(r => setImmediate(r)); active--; return { ok: true, text: () => '{}' }; } });
  await Promise.all(Array.from({ length: 20 }, () => t.request('https://media.example.org/data', { hosts: ['media.example.org'] })));
  assert.equal(peak, 2); assert.equal(t.active, 0); assert.equal(t.queue.length, 0);
});
test('dedup preserves remakes, types, episodes and editions', () => {
  const a = { id: 'a', ref: 'a', title: 'Film', year: '2000', kind: 'movie', ids: { imdb: 'tt1234567' } };
  assert.equal(hDeduplicate([a, { ...a, id: 'b', ref: 'b' }]).length, 1);
  assert.deepEqual(hDeduplicate([a, { ...a, ref: 'b' }])[0].sourceRefs, ['a', 'b']);
  for (const extra of [{ year: '2020', ids: {} }, { kind: 'series' }, { edition: 'Directors cut' }, { ids: { imdb: 'tt7654321' } }]) assert.equal(hDeduplicate([a, { ...a, ref: 'b', ...extra }]).length, 2);
  const ep = { ...a, kind: 'episode', season: 1, number: 1 }; assert.equal(hDeduplicate([ep, { ...ep, number: 2 }]).length, 2);
});
test('typo search is bounded and type filter is respected', () => { const a = { id: 's', ref: 's', title: 'Sintel', kind: 'movie' }; assert.equal(hRank([a], { q: 'Sintell' }).length, 1); assert.equal(hRank([a], { q: 'Sintel', type: 'series' }).length, 0); assert.equal(hDistance('x'.repeat(10000), 'foo'), 3); });
test('search preserves Japanese and other non-Latin titles', () => { const a = { id: 'anime', ref: 'anime', title: '千と千尋', kind: 'movie' }; assert.equal(hRank([a], { q: '千と千尋' }).length, 1); });
test('unknown year never collapses unrelated titles by spelling alone', () => { assert.equal(hDeduplicate([{ ref: 'a', title: 'Film', kind: 'movie' }, { ref: 'b', title: 'Film', kind: 'movie' }]).length, 2); });
test('tracks require matching content, episode and edition', () => {
  const item = { externalId: 'ep1', kind: 'episode', season: 1, number: 2, edition: 'extended' };
  const t = { contentId: 'ep1', season: 1, episode: 2, edition: 'extended', lang: 'es-419', url: 'https://media.example.org/es.vtt' };
  assert.equal(hTracks([t], item, ['media.example.org'], 'subs', 'es-419').length, 1);
  for (const change of [{ contentId: 'other' }, { episode: 1 }, { season: 2 }, { edition: '' }, { url: 'https://evil.org/a.vtt' }]) assert.equal(hTracks([{ ...t, ...change }], item, ['media.example.org'], 'subs', 'es-419').length, 0);
});
test('subtitle language preference does not relabel undetermined tracks', () => {
  const item = { externalId: 'f', kind: 'movie', edition: '' }, base = { contentId: 'f' };
  const list = [{ ...base, lang: 'es-ES', url: 'https://media.example.org/es.vtt' }, { ...base, lang: 'es-MX', url: 'https://media.example.org/mx.vtt' }, { ...base, lang: 'und', url: 'https://media.example.org/und.srt' }];
  assert.equal(hTracks(list, item, ['media.example.org'], 'subs', 'es-419')[0].lang, 'es-MX'); assert.equal(hTracks(list, item, ['media.example.org'], 'subs', 'off').length, 0);
});
test('vision does not infer specs from a filename or title', () => { assert.equal(hVision({ title: '2160p.HDR.HEVC.mp4' }), undefined); const v = hVision({ video: { height: 720 }, sizeBytes: 1200 }); assert.equal(v.video.height, 720); assert.equal(v.video.hdr, undefined); assert.equal(v.video.codec, undefined); assert.match(hTechnical({ height: 1080, width: 1920 }), /1920/); });
test('CineInfo sanitizes cast and untrusted image destinations', () => { const m = hSanitizeMeta({ title: 'Film', cast: [{ name: 'Actor', character: 'Role', photo: 'https://evil.org/a.jpg' }], poster: 'javascript:evil', rating: 12 }); assert.equal(m.cast[0].photo, undefined); assert.equal(m.poster, undefined); assert.equal(m.rating, undefined); });

test('catalog rejects missing rights, duplicate ids and unauthorized domains', () => {
  enableCatalog();
  for (const items of [[film('f', { license: '' })], [film('f'), film('f')], [film('f', { streams: [{ url: 'https://evil.org/a.mp4' }] })]]) assert.throws(() => hParseCatalog({ schemaVersion: 1, items }));
});
test('catalog groups only real titles and contains deterministic stable refs', () => { enableCatalog(); const a = hParseCatalog(fixture), b = hParseCatalog(fixture); assert.equal(a[0].ref, b[0].ref); assert.equal(a[0].kind, 'movie'); });
test('series reject duplicate episodes and invalid coordinates', () => {
  enableCatalog(); const e = { id: 'ep', title: 'Episode', season: 1, number: 1, streams: [{ url: 'https://media.example.org/ep.mp4' }] };
  assert.throws(() => hParseCatalog({ schemaVersion: 1, items: [film('series', { kind: 'series', episodes: [e, { ...e, id: 'other' }] })] }), { code: 'schema' });
});
test('integration: search combines catalog and built-ins and caches remote reads', async () => {
  enableCatalog(); fixture.items = [film('sintel', { title: 'Sintel', year: '2010' })];
  const r = await plugin.search('Sintel'); assert.equal(r.items.length, 1); assert.equal(requests.length, 1);
  await plugin.search('Film'); await plugin.home(); assert.equal(requests.length, 1);
  const stream = await plugin.resolve(r.items[0].ref); const copies=await Promise.all(stream.alternatives.map(x=>plugin.resolve(x.ref))); assert.ok(copies.some(x => x.url === 'https://media.example.org/film.mp4'));
});
test('integration: 300-title catalog is retained within the bounded cache', async () => {
  enableCatalog(); fixture.items = Array.from({ length: 300 }, (_, i) => film('f' + i, { title: 'Film ' + i }));
  await plugin.search('Film'); await plugin.search('Film 42'); assert.equal(requests.length, 1);
});
test('disabled cache retains neither catalog nor merged source references', async () => {
  enableCatalog(); values.cacheMinutes = '0'; fixture.items = [film('sintel', { title: 'Sintel', year: '2010' })];
  await plugin.search('Sintel'); await plugin.search('Sintel'); assert.equal(requests.length, 2);
  assert.match((await plugin.settingsStatus()).cacheStatus, /^0 entradas/);
});
test('integration: a failed catalog cannot remove local search results', async () => {
  enableCatalog(); kino.fetch = async () => ({ ok: false, status: 500 });
  assert.equal((await plugin.search('Sintel')).items[0].ref, 'sintel');
});
test('integration: suspicious catalog is quarantined and does not contact injected host', async () => {
  enableCatalog(); fixture.items = [film('f', { streams: [{ url: 'https://evil.org/f.mp4' }] })];
  await plugin.search('Film'); const n = requests.length; await plugin.search('Film'); assert.equal(requests.length, n); assert.ok(requests.every(x => !x.url.includes('evil.org')));
});
test('integration: config change invalidates cached catalog and stable ids', async () => {
  enableCatalog(); const a = (await plugin.search('Authorized')).items[0]; values.catalogUrl = 'https://catalog.example.org/other.json';
  const b = (await plugin.search('Authorized')).items[0]; assert.notEqual(a.ref, b.ref); assert.equal(requests.length, 2);
});
test('integration: expired links cause exactly one fresh catalog read', async () => {
  enableCatalog(); fixture.items = [film('f', { streams: [{ url: 'https://media.example.org/old.mp4', expiresAt: Date.now() - 1000 }] })];
  const item = (await plugin.search('Authorized')).items[0]; fixture.items = [film('f')]; const stream = await plugin.resolve(item.ref);
  assert.equal(stream.url, 'https://media.example.org/film.mp4'); assert.equal(requests.length, 2);
});
test('integration: HEAD recovers with an alternative when primary is expired', async () => {
  enableCatalog(); values.verifyStreams = true; fixture.items = [film('f', { streams: [{ url: 'https://media.example.org/old.mp4' }, { url: 'https://media.example.org/good.mp4' }] })];
  const original = kino.fetch; kino.fetch = async (url, options) => options.method === 'HEAD' ? { ok: !url.includes('old'), status: url.includes('old') ? 404 : 200, url } : original(url, options);
  const item = (await plugin.search('Authorized')).items[0]; assert.equal((await plugin.resolve(item.ref)).url, 'https://media.example.org/good.mp4');
});
test('integration: episode audio and subtitle association survives resolving', async () => {
  enableCatalog(); fixture.items = [film('series', { kind: 'series', title: 'My Series', episodes: [{ id: 'e1', title: 'Ep 1', season: 1, number: 1, streams: [{ url: 'https://media.example.org/e1.mp4' }], subtitles: [{ contentId: 'e1', season: 1, episode: 1, lang: 'es-419', url: 'https://media.example.org/e1.vtt' }] }] })];
  const item = (await plugin.search('My Series')).items[0], eps = await plugin.episodes(item.ref);
  assert.equal(eps.episodes.length, 1); assert.equal((await plugin.resolve(eps.episodes[0].ref)).subtitles[0].lang, 'es-419');
});
test('integration: diagnostics and player panel perform no hidden network', async () => {
  enableCatalog(); await plugin.settingsStatus(); await plugin.action('selfcheck'); await plugin.panel({ ref: 'sintel', title: 'Sintel', tab: 'health' });
  assert.equal(requests.length, 0);
});
test('home avoids repeated movie rails while category tabs remain available', async () => {
  const rows = await plugin.home(), categories = await plugin.categories();
  assert.deepEqual(rows.map(x => x.id), ['open', 'series', 'documentaries', 'retro', 'education']);
  assert.ok(categories.some(x => x.id === 'shorts')); assert.ok(categories.some(x => x.id === 'movies'));
  assert.equal((await plugin.section({ tab: 'movies' })).rows[0].id, 'movies');
});
test('integration: metadata enrichment is opt-in and panel reuses sanitized cache', async () => {
  const meta = Object.assign(async () => ({ title: 'Sintel', year: '2010', overview: 'Verified source synopsis', cast: [{ name: 'Actor', character: 'Character' }] }), { byTitle: true });
  let calls = 0; kino.meta = Object.assign(async x => { calls++; return meta(x); }, { byTitle: true });
  await plugin.details('sintel'); assert.equal(calls, 0); values.metadataEnabled = true; await plugin.details('sintel'); assert.equal(calls, 1);
  const panel = await plugin.panel({ ref: 'sintel', title: 'Sintel' }); assert.ok(JSON.stringify(panel).includes('Actor')); assert.equal(calls, 1);
});
test('playback failure updates connector without persisting event details', async () => {
  await plugin.playerEvent({ type: 'failed', kind: 'SECRET https://private.org/token' }, { ref: 'sintel' });
  const status = await plugin.settingsStatus(); assert.match(status.healthStatus, /Degradado/); assert.ok(!JSON.stringify([...store]).includes('SECRET'));
});
test('diagnostic sanitization never stores arbitrary errors or URLs', () => {
  hLog('https://sensitive.org', 'SECRET'); const report = hDiagnosticReport(); assert.ok(!JSON.stringify(report).includes('SECRET')); assert.ok(!JSON.stringify([...store]).includes('sensitive'));
});
test('manual catalog disable survives cached search results until explicit reset', async () => {
  enableCatalog(); await plugin.search('Authorized'); await plugin.action('disableCatalog'); assert.equal((await plugin.search('Authorized')).items.length, 0);
  await plugin.action('resetConnectors'); assert.equal((await plugin.search('Authorized')).items.length, 1);
});
