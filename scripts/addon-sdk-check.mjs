import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const sdk=resolve(process.argv[2]);const {loadPlugin}=await import(pathToFileURL(resolve(sdk,'sandbox.mjs')));
const {checkScreenTree,checkScreenAnswer}=await import(pathToFileURL(resolve(sdk,'screen.mjs')));
const manifest=JSON.parse(readFileSync('kino-plugin.json'));const options={apiVersion:manifest.apiVersion,settings:manifest.settings};let checks=0;
for(const id of ['nuvio-sports','cncverse'])for(const device of ['phone','tv']){
 const settings={authorizedHosts:[{url:'https://addons.example.org/profile',addon:id+':AUTORIZADO'},{url:'https://media.example.org/'}]},store=new Map();let calls=0;
 const {plugin:p,sandboxed}=await loadPlugin(resolve('plugin.js'),{config:{get:k=>settings[k]},storage:{get:k=>store.get(k),set:(k,v)=>store.set(k,v)},fetch:async url=>{calls++;const data=url.endsWith('/manifest.json')?{catalogs:[{id:'live',type:'tv'}]}:url.includes('/catalog/')?{metas:[{id:'event:1',name:'Canal autorizado',type:'tv'}]}:{streams:[{url:'https://media.example.org/live.m3u8?token=fixture'}]};return {ok:true,status:200,text:()=>JSON.stringify(data)};}});assert.equal(sandboxed,true);
 let state={inputs:{}};let route={name:'main',params:{}};const ctx=()=>({device,lang:'es',size:{widthClass:device==='tv'?'expanded':'compact'},state,route});
 async function event(name,arg,value){const a=await p.screenEvent({...ctx(),name,arg,value});assert.deepEqual(checkScreenAnswer(a,'es',options).dropped,[]);checks++;if(a?.state)state={...state,...a.state};if(a?.route?.push)route={name:a.route.push,params:a.route.params||{}};return a;}
 async function tree(){const a=await p.screen(ctx());assert.deepEqual(checkScreenTree(a,'es',undefined,options).dropped,[]);checks++;return a;}
 assert.equal(await p.validateSettings(settings),null);checks++;
 await event('open');const home=await tree();assert.deepEqual(Array.from(home.bottomNavigationBar.items,x=>x.key),['home','movies','series','saved']);checks++;
 const cat=(await p.liveCategories()).find(x=>x.id===id+'-live');assert.ok(cat);checks++;
 const channel=(await p.liveChannels({categoryId:cat.id})).items[0];assert.ok(channel.ref.startsWith('add-'));checks++;
 await event('detail',channel.ref);await tree();await event('play',channel.ref);const stream=await p.resolve(channel.ref);assert.equal(stream.url,'https://media.example.org/live.m3u8?token=fixture');checks++;
 assert.equal(calls,3);checks++;
}
writeFileSync('evidence/addon-sdk-check.json',JSON.stringify({checks,providers:['nuvio-sports','cncverse'],devices:['phone','tv'],network:'fixtures only',physicalPlayback:false},null,2)+'\n');console.log(checks+' addon SDK checks, zero drops; simulated network only.');
