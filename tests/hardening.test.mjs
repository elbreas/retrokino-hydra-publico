import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.env.HYDRA_TEST_ROOT || resolve(import.meta.dirname, '..');
const load = file => import(pathToFileURL(resolve(root, 'src', file)));
const { HydraCache, hCache } = await load('cache.js');
const { HydraBudget, HydraTransport } = await load('network.js');
const { hPool } = await load('util.js');
const { hDeduplicate, hFilter } = await load('fusion.js');
const { hCineInfo } = await load('cineinfo.js');
const { hRunConnector, hParseCatalog } = await load('connectors.js');
const { hHealth } = await load('health.js');
const plugin = await load('plugin.js');
let values, store;
const deferred = () => { let resolve; const promise = new Promise(r => { resolve = r; }); return { promise, resolve }; };
const ok = (body = {}) => ({ ok: true, status: 200, text: () => JSON.stringify(body) });
const movie = (ref, ids = {}, extra = {}) => ({ id: ref, ref, title: 'Solaris', kind: 'movie', year: '1972', ids, ...extra });
beforeEach(async () => {
  values = {}; store = new Map();
  globalThis.kino = { config: { get: k => values[k] }, storage: { get: k => store.get(k), set: (k,v) => store.set(k,v) }, sleep: async () => {}, fetch: async () => ok() };
  await plugin.action('resetConnectors'); await plugin.action('clearLogs');
});

test('regression: pool drains started workers and schedules no new items after failure', async () => {
  const slow = deferred(); const started = []; let settled = false;
  const result = hPool([0,1,2], 2, async i => { started.push(i); if (i === 0) throw Error('failed'); await slow.promise; }).then(() => { settled = true; }, () => { settled = true; });
  await new Promise(r => setImmediate(r));
  try { assert.equal(settled, false); } finally { slow.resolve(); await result; }
  assert.deepEqual(started, [0,1]);
});
test('regression: cache single-flight returns independent snapshots', async () => {
  const c = new HydraCache(); const [a,b] = await Promise.all([c.once('x', 1000, () => ({ ids: { tmdb: 1 } })), c.once('x', 1000, () => { throw Error('duplicate'); })]);
  a.ids.tmdb = 2; assert.equal(b.ids.tmdb, 1); assert.equal(c.get('x').ids.tmdb, 1);
});
test('regression: an uncacheable replacement cannot leave the previous value', () => {
  const c = new HydraCache({ maxBytes: 1024 }); c.put('x','old',1000); c.put('x','x'.repeat(1000),1000); assert.equal(c.get('x'), undefined);
});
test('regression: zero-TTL replacement removes an older retained entry', () => {
  const c = new HydraCache(); c.put('x','old',1000); c.put('x','new',0); assert.equal(c.get('x'),undefined);
});
test('regression: merged identities retain new IDs and reject a later conflict', () => {
  const out = hDeduplicate([movie('a',{imdb:'tt1234567'}), movie('b',{tmdb:1}), movie('c',{tmdb:2})]);
  assert.equal(out.length,2); assert.equal(out[0].ids.tmdb,1); assert.deepEqual(out[0].sourceRefs,['a','b']);
});
test('regression: a loose result cannot choose between two identified same-title works', () => {
  const out = hDeduplicate([movie('loose'), movie('a',{tmdb:1}), movie('b',{tmdb:2})]);
  assert.equal(out.length,3); assert.equal(out[0].ref,'loose');
});
test('regression: conflicting known years stay separate even with repeated provider ID', () => {
  assert.equal(hDeduplicate([movie('a',{tmdb:1}), movie('b',{tmdb:1},{year:'2002'})]).length,2);
});
test('regression: CineInfo refuses a provider response with conflicting IDs', async () => {
  values.metadataEnabled = true; kino.meta = async () => ({ title:'Wrong', ids:{tmdb:2}, overview:'OTHER WORK' });
  const out = await hCineInfo(movie('a',{tmdb:1})); assert.equal(out.title,'Solaris'); assert.equal(out.overview,'');
});
test('regression: an episode ID is never submitted as a movie to Kino metadata', async () => {
  values.metadataEnabled = true; let calls = 0; kino.meta = async () => { calls++; return {}; };
  await hCineInfo(movie('a',{tmdb:1},{kind:'episode',season:1,number:1})); assert.equal(calls,0);
});
test('regression: late old-configuration errors cannot quarantine the new source', async () => {
  const pending = deferred(); const result = hRunConnector('catalog', async () => { await pending.promise; throw Object.assign(Error('old'),{code:'security'}); });
  values.catalogUrl = 'https://catalog.example.org/new.json'; pending.resolve();
  await assert.rejects(result,{code:'config'}); assert.equal(hHealth().state('catalog').quarantine,false);
});
test('regression: disabling a source while a request runs discards its late result', async () => {
  const pending = deferred(); const result = hRunConnector('catalog', async () => { await pending.promise; return ['old']; });
  hHealth().disable('catalog',true); pending.resolve(); await assert.rejects(result,{code:'config'});
});
test('regression: local budget exhaustion releases half-open probe without provider strike', async () => {
  const state = hHealth().state('catalog'); state.failures=3; state.openUntil=Date.now()-1;
  await assert.rejects(hRunConnector('catalog',async()=>{throw Object.assign(Error('local'),{code:'budget'});}),{code:'budget'});
  assert.equal(state.failures,3); assert.equal(state.probing,false); assert.doesNotThrow(()=>hHealth().before('catalog'));
});
test('CineInfo rejects a different known year in a title match', async () => {
  values.metadataEnabled = true; kino.meta = Object.assign(async () => ({title:'Solaris',year:'1973',overview:'Wrong year'}),{byTitle:true});
  assert.equal((await hCineInfo(movie('x'))).overview,'');
});
test('dedup preserves input objects, source order and identity with an unknown-year loose result', () => {
  const input = [movie('loose',{}, {year:undefined}),movie('known',{tmdb:1})], before=JSON.stringify(input);
  assert.equal(hDeduplicate(input).length,2); assert.equal(JSON.stringify(input),before);
});
test('a missing primary year cannot erase a known year constraint', () => {
  const out=hDeduplicate([movie('unknown',{tmdb:1},{year:undefined}),movie('known',{tmdb:1}),movie('remake',{tmdb:1},{year:'2002'})]);
  assert.equal(out.length,2);assert.equal(out[0].year,'1972');assert.deepEqual(out[0].sourceRefs,['unknown','known']);
});
test('one invocation budget counts requests and retries across hosts', async () => {
  const budget = new HydraBudget({maxRequests:2}); let calls=0;
  const t = new HydraTransport({fetcher:async()=>{calls++;return ok();}});
  await t.request('https://one.example.org/a',{hosts:['one.example.org'],budget});
  await t.request('https://two.example.org/b',{hosts:['two.example.org'],budget});
  await assert.rejects(t.request('https://one.example.org/c',{hosts:['one.example.org'],budget}),{code:'budget'}); assert.equal(calls,2);
});
test('remaining operation time caps native timeout and prevents an over-budget retry', async () => {
  let now=0,calls=0,sleeps=0; const budget=new HydraBudget({now:()=>now,durationMs:80});
  const t=new HydraTransport({fetcher:async(u,o)=>{calls++;assert.equal(o.timeoutMs,80);now=10;return {ok:false,status:500};},sleep:async()=>{sleeps++;}});
  await assert.rejects(t.request('https://media.example.org/a',{hosts:['media.example.org'],budget}),{code:'budget'}); assert.equal(calls,1); assert.equal(sleeps,0);
});
test('expired queued operations never start a native request', async () => {
  let now=0,calls=0; const hold=deferred();
  const t=new HydraTransport({limit:1,fetcher:async()=>{calls++;await hold.promise;return ok();}});
  const first=t.request('https://media.example.org/a',{hosts:['media.example.org'],budget:new HydraBudget({now:()=>now,durationMs:1000})});
  const second=t.request('https://media.example.org/b',{hosts:['media.example.org'],budget:new HydraBudget({now:()=>now,durationMs:50})});
  const rejection=assert.rejects(second,{code:'budget'}); await Promise.resolve(); now=100;hold.resolve();await first;await rejection;assert.equal(calls,1);assert.equal(t.active,0);
});
test('per-host queue allows a different host to use the remaining slot', async () => {
  const hold=deferred(),started=[]; const t=new HydraTransport({limit:3,perHost:1,fetcher:async u=>{started.push(new URL(u).hostname);await hold.promise;return ok();}});
  const work=['one','one','two'].map((host,i)=>t.request('https://'+host+'.example.org/'+i,{hosts:[host+'.example.org']}));
  await new Promise(r=>setImmediate(r)); assert.deepEqual(started,['one.example.org','two.example.org']); hold.resolve(); await Promise.all(work); assert.equal(t.hosts.size,0);assert.equal(t.active,0);
});
test('bounded queue rejects overflow and releases every accepted request', async () => {
  const hold=deferred();let calls=0;const t=new HydraTransport({limit:1,maxQueue:1,fetcher:async()=>{calls++;await hold.promise;return ok();}});
  const first=t.request('https://media.example.org/1',{hosts:['media.example.org']});const second=t.request('https://media.example.org/2',{hosts:['media.example.org']});
  await assert.rejects(t.request('https://media.example.org/3',{hosts:['media.example.org']}),{code:'busy'});hold.resolve();await Promise.all([first,second]);assert.equal(calls,2);assert.equal(t.queue.length,0);assert.equal(t.active,0);
});
test('a revoked operation does not retry its previous configured URL', async () => {
  let valid=true,calls=0;const budget=new HydraBudget({valid:()=>valid});const t=new HydraTransport({fetcher:async()=>{calls++;valid=false;return {ok:false,status:500};}});
  await assert.rejects(t.request('https://media.example.org/a',{hosts:['media.example.org'],budget}),{code:'config'});assert.equal(calls,1);
});
test('caller retry option cannot increase the maximum retry count', async () => {
  let calls=0;const t=new HydraTransport({fetcher:async()=>{calls++;return {ok:false,status:500};}});
  await assert.rejects(t.request('https://media.example.org/a',{hosts:['media.example.org'],retries:999}),{code:'http_500'});assert.equal(calls,2);
});
test('410 and policy errors never pass validation or retry', async () => {
  for (const status of [401,403,404,410,416,429,500]) {
    let calls=0;const t=new HydraTransport({fetcher:async()=>{calls++;return {ok:false,status};}});
    await assert.rejects(t.request('https://media.example.org/a.mp4',{hosts:['media.example.org'],method:'HEAD',json:false,retries:0}));assert.equal(calls,1);
  }
});
test('regression: verification can recover with the fourth available copy', async () => {
  values.catalogUrl='https://catalog.example.org/library.json';values.authorizedHosts=[{url:'https://media.example.org/'}];values.verifyStreams=true;
  let heads=0;kino.fetch=async(u,o)=>o.method==='HEAD'?(heads++,{ok:u.endsWith('/4.mp4'),status:u.endsWith('/4.mp4')?200:404}):ok({schemaVersion:1,items:[{id:'film',title:'Recovery Film',kind:'movie',license:'Personal permission',sourceUrl:'https://studio.example.org/rights',streams:[1,2,3,4].map(i=>({url:'https://media.example.org/'+i+'.mp4'}))}]});
  const item=(await plugin.search('Recovery')).items[0]; assert.equal((await plugin.resolve(item.ref)).url,'https://media.example.org/4.mp4'); assert.equal(heads,4);
});
test('catalog rejects orphan episodes and series without available episodes', () => {
  values.authorizedHosts=[{url:'https://media.example.org/'}];
  const item={id:'x',title:'Example',license:'Personal permission',sourceUrl:'https://studio.example.org/rights',streams:[{url:'https://media.example.org/x.mp4'}]};
  for (const entry of [{...item,kind:'episode'},{...item,kind:'series',episodes:[]}]) assert.throws(()=>hParseCatalog({schemaVersion:1,items:[entry]}),{code:'schema'});
});
test('typed categories cannot be changed by untrusted category labels', () => {
  const items=[movie('m',{}, {categories:['series','live']}),movie('s',{}, {kind:'series',categories:['movies']}),movie('l',{}, {kind:'live',categories:['movies']})];
  assert.deepEqual(hFilter(items,'movies').map(x=>x.ref),['m']);assert.deepEqual(hFilter(items,'series').map(x=>x.ref),['s']);assert.deepEqual(hFilter(items,'live').map(x=>x.ref),['l']);
});
test('reset during an old request prevents its error from re-quarantining the connector', async () => {
  const hold=deferred();const old=hRunConnector('catalog',async()=>{await hold.promise;throw Object.assign(Error('old'),{code:'security'});});
  hHealth().reset('catalog');hold.resolve();await assert.rejects(old,{code:'config'});assert.equal(hHealth().state('catalog').quarantine,false);
});
test('revoked successful HTTP response is discarded before returning its body', async () => {
  let valid=true;const budget=new HydraBudget({valid:()=>valid});const t=new HydraTransport({fetcher:async()=>{valid=false;return ok({old:true});}});
  await assert.rejects(t.request('https://media.example.org/a',{hosts:['media.example.org'],budget}),{code:'config'});
});
