import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const sdk=resolve(process.argv[2]||'../official-sdk/sdk');
const {loadPlugin}=await import(pathToFileURL(resolve(sdk,'sandbox.mjs')));
const {checkPanelOutput}=await import(pathToFileURL(resolve(sdk,'panel.mjs')));
const settings={catalogUrl:'https://catalog.example.org/catalog.json',authorizedHosts:[{url:'https://media.example.org/'}]};
const fixture={schemaVersion:1,items:[{id:'f',title:'Authorized fixture',kind:'movie',edition:'edition-a',license:'Authorized test fixture',sourceUrl:'https://media.example.org/rights',streams:[{url:'https://media.example.org/film.mp4'}],cineInfo:{contentId:'f',edition:'edition-a',sourceUrl:'https://media.example.org/credits',cast:[{id:'a',name:'Actor',character:'Character'}],music:[{id:'s',title:'Song',artist:'Artist'}],cues:[{startMs:0,endMs:2000,castIds:['a'],musicIds:['s']}]}}]};let network=0;
const {plugin,sandboxed}=await loadPlugin(resolve('plugin.js'),{config:{get:k=>settings[k]},storage:{get:()=>null,set:()=>{}},fetch:async url=>{network++;return {ok:true,status:200,url,text:()=>JSON.stringify(fixture)};}});assert.equal(sandboxed,true);
const found=await plugin.search('Authorized fixture');assert.equal(found.items.length,1);const before=network;let checks=0;
for(const device of ['phone','tv'])for(const positionMs of [1000,2000]){const context={device,kind:'movie',ref:found.items[0].ref,title:'Authorized fixture',tab:'info',positionMs};const value=await plugin.panel(context);const result=checkPanelOutput('panel',value,[],{context,apiVersion:19});assert.equal(result.ok,true,JSON.stringify(result));assert.deepEqual(result.drops||[],[]);assert.equal(JSON.stringify(value).includes('En este intervalo'),positionMs<2000);checks++;}
assert.equal(network,before);writeFileSync('evidence/context-sdk-check.json',JSON.stringify({checks,sandboxed,fixtureFetches:network,panelFetches:network-before,limitations:'Synthetic provider credits and time intervals, not verified film credits or native Android.'},null,2)+'\n');console.log(checks+' contextual panels validated; zero panel fetches.');
