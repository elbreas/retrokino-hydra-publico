// Host V8 measurements only, never an Android/QuickJS performance claim.
import { performance } from 'node:perf_hooks';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const settings = {}, storage = new Map(); let calls = 0;
globalThis.kino = { config: { get: k => settings[k] }, storage: { get: k => storage.get(k), set: (k, v) => storage.set(k, v) }, fetch: async url => { calls++; return { ok: true, status: 200, url, text: () => JSON.stringify({ schemaVersion: 1, items: Array.from({ length: 300 }, (_, i) => ({ id: 'f' + i, title: 'Authorized title ' + i, kind: 'movie', year: '2020', license: 'Personal authorization', sourceUrl: 'https://studio.example.org/rights', streams: [{ url: 'https://media.example.org/' + i + '.mp4' }] })) }) }; } };
const start = performance.now(), plugin = await import(pathToFileURL(resolve('plugin.js'))), startupMs = performance.now() - start;
let times = [];
for (let i = 0; i < 100; i++) { const t = performance.now(); await plugin.search('Sintel'); times.push(performance.now() - t); }
times.sort((a, b) => a - b);
const local = { searches: 100, medianMs: times[50], p95Ms: times[95], outboundCalls: calls };
settings.catalogUrl = 'https://catalog.example.org/hydra.json'; settings.authorizedHosts = [{ url: 'https://media.example.org/' }];
const coldStart = performance.now(); await plugin.search('Authorized'); const catalogColdMs = performance.now() - coldStart;
times = []; const memoryBefore = process.memoryUsage().heapUsed;
for (let i = 0; i < 100; i++) { const t = performance.now(); await plugin.search('Authorized title 42'); times.push(performance.now() - t); }
if (global.gc) global.gc(); times.sort((a, b) => a - b);
const result = { environment: 'Node ' + process.version + ', ' + process.platform + '/' + process.arch + '; simulated in-memory HTTP fixture; not Android', startupMs, local, catalog: { titles: 300, coldMs: catalogColdMs, warmSearches: 100, medianMs: times[50], p95Ms: times[95], outboundFixtureCalls: calls, heapBeforeBytes: memoryBefore, heapAfterBytes: process.memoryUsage().heapUsed }, limitations: ['Native decoder, video startup, Android RSS, hardware codecs and sustained playback were not measured.', 'Cache admission remains bounded: unusually verbose catalogs may be served without retention.'] };
writeFileSync('evidence/benchmark.json', JSON.stringify(result, null, 2) + '\n'); console.log(JSON.stringify(result, null, 2));
