// Official SDK contract validation of phone/TV trees and real plugin state transitions.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const sdk=resolve(process.argv[2]||'../official-sdk/sdk');
const {loadPlugin}=await import(pathToFileURL(resolve(sdk,'sandbox.mjs')));
const {checkScreenTree,checkScreenAnswer,countNodes}=await import(pathToFileURL(resolve(sdk,'screen.mjs')));
const manifest=JSON.parse(readFileSync('kino-plugin.json'));const options={apiVersion:manifest.apiVersion,settings:manifest.settings};
const settings={},storage=new Map();let outbound=0;
const {plugin:p,sandboxed}=await loadPlugin(resolve('plugin.js'),{config:{get:k=>settings[k]},storage:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v)},fetch:async()=>{outbound++;throw Error('Network disabled by fixture');}});
assert.equal(sandboxed,true);const checks=[];
for(const device of ['phone','tv']){
 let state={inputs:{},ui:{}},route={name:'main',params:{}};
 const context=()=>({device,lang:'es',size:{widthClass:device==='tv'?'expanded':'compact'},state,route});
 async function tree(name){const value=await p.screen(context());const result=checkScreenTree(value,'es',undefined,options);assert.deepEqual(result.dropped,[],device+' '+name+': '+result.dropped);assert(result.tree);assert(countNodes(result.tree)<=600);checks.push({device,name,type:'tree',nodes:countNodes(result.tree),stateBytes:Buffer.byteLength(JSON.stringify(state)),drops:result.dropped});assert(Buffer.byteLength(JSON.stringify(state))<65536);}
 async function event(name,arg,value){const raw=await p.screenEvent({...context(),name,arg,value});const result=checkScreenAnswer(raw,'es',options);assert.deepEqual(result.dropped,[],device+' '+name+': '+result.dropped);checks.push({device,name,type:'answer',drops:result.dropped});if(raw?.state)state={...state,...raw.state};if(raw?.route?.push)route={name:raw.route.push,params:raw.route.params||{}};if(raw?.route?.pop)route={name:'main',params:{}};return raw;}
 await tree('first-loading');await event('open');await tree('home');
 await event('nav',undefined,'movies');await tree('movies-page-1');await event('page','1');await tree('movies-page-2');
 await event('nav',undefined,'series');await tree('series');await event('detail','caminandes');await tree('series-detail');await event('play','caminandes');await event('back');
 await event('nav',undefined,'home');await event('detail','sintel');await tree('movie-detail');await event('favorite','sintel');await tree('favorite-added');
 await event('sourcesFor','sintel');await tree('source-selector');await event('playCopy',state.detail.options[0].ref);await event('reload');await tree('detail-reloaded');await event('back');
 await event('nav',undefined,'saved');await tree('saved');await event('nav',undefined,'sources');assert.equal(state.view.tab,'home');await tree('removed-sources-fallback');
 route={name:'main',params:{}};await event('searchOpen');await tree('empty-search');state.inputs={query:'Sintell',kind:'movie',source:'blender',sort:'relevance'};
 await event('search');await tree('search-results');state.inputs.query='NOT_AN_AVAILABLE_TITLE';await event('search');await tree('empty-results');
 await event('back');await event('nav',undefined,'home');
 state.inputs={query:'color del espacio',kind:'movie',source:'nasa',sort:'relevance'};await event('searchOpen');await event('search');await tree('nasa-search');await event('detail','nasa-color');await tree('nasa-detail');await event('sourcesFor','nasa-color');await tree('nasa-copies');await event('playCopy',state.detail.options[0].ref);await event('back');
 settings.ownLive=[{title:'Authorized fixture channel',url:'https://media.example.org/live.m3u8'}];await event('reload');const channels=await p.liveChannels({categoryId:'own-live'});await event('play',channels.items[0].ref);
 delete settings.ownLive;
}
assert.equal(outbound,0);
writeFileSync('evidence/screen-check.json',JSON.stringify({sandboxed,checks:checks.length,outboundFixtureCalls:outbound,results:checks,limitations:'SDK V8/JSON validation and state transitions; not native Flutter rendering, Android decoder or physical D-pad tests.'},null,2)+'\n');
console.log('Screen SDK: '+checks.length+' phone/TV checks, zero drops and zero JSON network calls.');
