// Run against an independently cloned, pinned official Kino SDK; no network fixtures required.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const sdk = resolve(process.argv[2] || '../official-sdk/sdk');
const { loadPlugin } = await import(pathToFileURL(resolve(sdk, 'sandbox.mjs')));
const { checkOutput, validateManifest, checkSettingsOutput } = await import(pathToFileURL(resolve(sdk, 'contract.mjs')));
const { checkPanelOutput } = await import(pathToFileURL(resolve(sdk, 'panel.mjs')));
const manifest = JSON.parse(readFileSync('kino-plugin.json', 'utf8'));
const settings = {}, storage = new Map(), calls = [];
const bridge = { config: { get: k => settings[k] }, storage: { get: k => storage.get(k), set: (k, v) => storage.set(k, v) }, sleep: async () => {}, fetch: async u => { calls.push(u); throw Error('Network disabled by fixture'); } };
const { plugin, sandboxed } = await loadPlugin(resolve('plugin.js'), bridge);
assert.equal(sandboxed, true);
const checks = [];
const m = validateManifest(JSON.stringify(manifest), { exports: Object.keys(plugin) }); assert.equal(m.ok, true, JSON.stringify(m)); checks.push({ name: 'manifest', drops: [] });
const cases = [ ['home'], ['browse', 'open'], ['search', { q: 'Sintel' }], ['search', { q: 'Sintell' }], ['search', { q: '' }], ['categories'], ['section', { tab: 'series' }], ['episodes', 'caminandes'], ['details', 'sintel'], ['liveCategories'], ['liveChannels', { categoryId: 'own-live' }], ['liveSearch', { query: 'test' }], ...['bbb', 'sintel', 'tears', 'spring', 'sprite', 'wing', 'caminandes-1', 'caminandes-2', 'caminandes-3','nasa-color','nasa-arctic','nasa-atoms','nasa-santorini','nasa-artemis','nasa-apollo'].map(x => ['resolve', x]) ];
for (const [fn, ...args] of cases) {
  const output = await plugin[fn](...args);
  const result = fn === 'details' ? checkOutput('episodes', { series: output, episodes: [] }, manifest) : checkOutput(fn, output, manifest);
  assert.deepEqual(result.drops, [], fn + ': ' + JSON.stringify(result.drops)); checks.push({ name: fn + ':' + JSON.stringify(args), drops: result.drops });
}
for (const tab of ['info', 'technical', 'health']) {
  const context = { title: 'Sintel', ref: 'sintel', kind: 'movie', tab, stats: { width: 1920, height: 1080, videoCodec: 'h264' }, device: 'tv', values: { video: {}, plugin: {} } };
  const result = checkPanelOutput('panel', await plugin.panel(context), [], { context, apiVersion: manifest.apiVersion });
  assert.equal(result.ok, true, JSON.stringify(result)); assert.deepEqual(result.drops || [], [], JSON.stringify(result)); checks.push({ name: 'panel:' + tab, drops: result.drops || [] });
}
for (const [fn, args] of [['settingsStatus', []], ['action', ['selfcheck']], ['validateSettings', [{ ownMovies: [] }]]]) {
  const drops = [], result = checkSettingsOutput(fn, await plugin[fn](...args), manifest, x => x, x => drops.push(x));
  assert.deepEqual(drops, []);
  if (fn === 'settingsStatus') for (const s of manifest.settings.filter(x => x.type === 'status')) assert.ok(result[s.key], s.key);
  if (fn === 'action') assert.ok(result.message);
  if (fn === 'validateSettings') assert.equal(result.accepted, true);
  checks.push({ name: fn, result, drops });
}
assert.equal(calls.length, 0);
writeFileSync('evidence/sdk-check.json', JSON.stringify({ sandboxed, checks: checks.length, outboundFixtureCalls: calls.length, results: checks }, null, 2) + '\n');
console.log('Official SDK sandbox: ' + checks.length + ' checks; no dropped items; no network calls.');
