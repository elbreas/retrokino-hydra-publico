import { hPremiumEnabled } from './premium.js';
import { H_PHASE_ONE } from './premium-data.js';
// Original Hydra interface, inspired by the responsibilities observed in Xuper/YojaTV.
// State contains bounded presentation data, not streams, credentials or entire catalogs.
import { hText, hBytes, hError, hKey } from './util.js';
import { hBegin } from './core.js';
import { hCollect, hDeduplicate, hFilter, hRank } from './fusion.js';
import { hCard } from './content.js';
import { hFind } from './connectors.js';
import { hCineInfo } from './cineinfo.js';
import { hSourceOptions } from './resolver.js';
import { hLibrary, hFavorite, hClearRecent, hValidRef } from './library.js';
import { hSettingsKey, hConfig } from './settings.js';
import { hDiagnosticReport } from './diagnostics.js';
import { EPISODES } from './catalog.js';
import { hSecure } from './shield.js';
const H_TABS = ['home', 'movies', 'series', 'saved', 'sources'];
const H_SOURCES = ['all', 'blender', 'personal', 'catalog', 'nasa', 'premiumtv'];
const H_SORTS = ['relevance', 'newest', 'title'];
const H_PAGE = 12;
function hPicture(raw) { return typeof raw === 'string' && raw.length <= 512 && hSecure(raw) ? raw : undefined; }
export function hUiCard(item) {
  const card = hCard(item);
  return { id: card.id, ref: card.ref, title: hText(card.title, 120), kind: card.kind,
    ...(card.year ? { year: card.year } : {}), ...(hPicture(card.poster) ? { poster: card.poster } : {}),
    overview: hText(item.summary, 180), source: hText(item.source, 40) || 'Fuente propia', connector: item.connector,
    ...(item.runtimeMinutes ? { runtimeMinutes: item.runtimeMinutes } : {}) };
}
function hBoundState(state) {
  // A conservative budget below Kino's 65536-byte state limit, including inputs/UI overhead.
  while (Array.isArray(state.rails) && hBytes(state)>45000) {
    const longest=state.rails.slice().sort((a,b)=>b.items.length-a.items.length)[0];
    if(!longest||longest.items.length<=1) break;
    longest.items.pop();
  }
  if (hBytes(state) > 50000) throw hError('too_large', 'Hay demasiada información para esta vista. Reduce los filtros.');
  return state;
}
function hOrder(items, sort) {
  if (sort === 'newest') return items.slice().sort((a,b) => Number(b.year || 0)-Number(a.year || 0) || a.title.localeCompare(b.title));
  if (sort === 'title') return items.slice().sort((a,b) => a.title.localeCompare(b.title));
  return items;
}
function hSavedItems(items, refs) { return refs.flatMap(ref => { const item = items.find(x => x.ref === ref || x.sourceRefs?.includes(ref)); return item ? [item] : []; }).filter((x,i,a) => a.findIndex(y=>y.ref===x.ref)===i); }
export async function hScreenView(options = {}, budget) {
  const tab = H_TABS.includes(options.tab) ? options.tab : 'home';
  const source = H_SOURCES.includes(options.source) ? options.source : 'all';
  const sort = H_SORTS.includes(options.sort) ? options.sort : 'relevance';
  const q = hText(options.q, 100), kind = ['movie','series','live'].includes(options.kind) ? options.kind : 'all';
  let all = hDeduplicate(await hCollect(budget));
  if (source !== 'all') all = all.filter(x=>x.connector===source);
  const lib = hLibrary(), movies = all.filter(x=>x.kind==='movie'), series = all.filter(x=>x.kind==='series');
  let items = options.search ? (q ? hRank(all,{q,...(kind!=='all'?{type:kind}:{})}) : [])
    : tab === 'movies' ? movies : tab === 'series' ? series : tab === 'saved' ? hSavedItems(all,options.collection==='recent'?lib.recent:lib.favorites) : all.filter(x=>x.kind!=='live');
  items = hOrder(items,sort);
  const page = Math.min(Math.max(0, Math.trunc(Number(options.page)||0)),Math.max(0,Math.ceil(items.length/H_PAGE)-1));
  const latest = hOrder(movies.filter(x=>x.connector!=='nasa'&&Number(x.year)>=2013),'newest').slice(0,6);
  const remaining = movies.filter(x=>x.connector!=='nasa'&&!latest.some(y=>y.ref===x.ref)).slice(0,8);
  const rails = [
    { title:'Tus favoritos', category:'saved', items:hSavedItems(all,lib.favorites).slice(0,6) },
    { title:'Vistos recientemente', category:'recent', items:hSavedItems(all,lib.recent).slice(0,6) },
    { title:'Obras recientes por año', category:'movies', items:latest },
    { title:'Más cine abierto', category:'movies', items:remaining },
    {title:'Espacio y ciencia · NASA',category:'education',items:all.filter(x=>x.connector==='nasa').slice(0,6)},
    { title:'Series y colecciones', category:'series', items:series.slice(0,6) },
    { title:'Tu biblioteca configurada', category:'own', items:all.filter(x=>x.connector==='personal'||x.connector==='catalog').slice(0,6) },
    { title:'Televisión autorizada', category:'live', items:all.filter(x=>x.kind==='live').slice(0,6) }
  ].filter(r=>r.items.length).map(r=>({...r,items:r.items.map(hUiCard)}));
  const featured = all.find(x=>x.ref==='sintel') || movies.find(x=>x.poster) || movies[0];
  return hBoundState({ signature:hSettingsKey(), tab, q, kind, source, sort, collection:options.collection==='recent'?'recent':'favorites', search:options.search===true, page, total:items.length,
    items:tab==='home'&&!options.search?[]:items.slice(page*H_PAGE,(page+1)*H_PAGE).map(hUiCard), rails:tab==='home'&&!options.search?rails:[],
    featured:featured?{...hUiCard(featured),...(hPicture(featured.backdrop)?{backdrop:featured.backdrop}:{})}:null, counts:{movies:movies.length,series:series.length,live:all.filter(x=>x.kind==='live').length} });
}
const txt = (text,style='p',extra={}) => ({type:'Text',text:hText(text,1500),style,...extra});
const button = (label,event,arg,extra={}) => ({type:'Button',variant:'secondary',labelText:label,onPressed:{event,...(arg!==undefined?{arg}:{})},...extra});
function hTile(item,prefix='grid') {
  return {type:'Card',key:'film-'+prefix+'-'+item.ref,width:{compact:120,medium:160,expanded:160},variant:'plain',flush:true,onTap:{event:'detail',arg:item.ref},children:[
    {type:'Image',url:item.poster,aspect:'2:3',fit:'cover',alt:item.title,
      fallback:{type:'Column',padding:12,gap:8,children:[{type:'Icon',name:item.kind==='series'?'tv':'movie'},txt(item.title,'caption',{maxLines:3})]}},
    {type:'Column',padding:8,gap:4,children:[txt(item.title,'label',{maxLines:2}),txt([item.year,item.source].filter(Boolean).join(' · '),'caption',{maxLines:1,color:'muted'})]}
  ]};
}
function hRail(rail) {
  return {type:'Column',gap:8,children:[
    {type:'Row',mainAxisAlignment:'spaceBetween',children:[txt(rail.title,'h3'),button('Ver más','category',rail.category)]},
    {type:'SingleChildScrollView',direction:'horizontal',height:{compact:240,expanded:320},children:[{type:'Row',gap:12,children:rail.items.map(item=>hTile(item,hKey(rail.title+'|'+rail.category)))}]}
  ]};
}
function hFrame(ctx,title,children,{front=false,nav=true}={}) {
  const tab = H_TABS.includes(ctx.state?.view?.tab)?ctx.state.view.tab:'home';
  return {type:'Scaffold',appBar:{type:'AppBar',title,dense:true,mergeWithKinoBar:true,divider:false,
    leading:{type:'IconButton',icon:front?'close':'arrow_back',labelText:front?'Cerrar Hydra':'Volver',onPressed:front?{go:{close:true}}:'back'},
    actions:[{type:'IconButton',icon:'search',labelText:'Buscar en Hydra',onPressed:'searchOpen'},{type:'IconButton',icon:'refresh',labelText:'Actualizar vista',onPressed:'reload'}]},
    body:{type:'SingleChildScrollView',padding:{compact:16,expanded:24},children:[{type:'Column',gap:24,children}]},
    ...(nav?{bottomNavigationBar:{type:'NavigationBar',value:tab,onChanged:'nav',items:[
      {key:'home',icon:'home',label:'Inicio'},{key:'movies',icon:'movie',label:'Películas'},{key:'series',icon:'tv',label:'Series'},
      {key:'saved',icon:'heart',label:'Favoritos'},{key:'sources',icon:'tune',label:'Fuentes'}]}}:{})};
}
function hSourcesPage(ctx) {
  const report=hDiagnosticReport();
  return hFrame(ctx,'Fuentes y preferencias',[
    txt('Tu biblioteca, tus fuentes','h2'),txt('Hydra reúne lo disponible en Blender, tus enlaces y tu catálogo autorizado. Las fichas de Kino no añaden una fuente de reproducción.'),
    ...report.connectors.map(c=>({type:'Card',variant:'outlined',children:[txt(c.id==='blender'?'Blender Open Movies':c.id==='personal'?'Biblioteca personal':c.id==='nasa'?'NASA · documentales':c.id==='premiumtv'?'PremiumTV · selección':'Catálogo autorizado','h3'),txt(c.id==='premiumtv'&&!hPremiumEnabled()?'Experimental · desactivada':c.id==='catalog'&&!hConfig('catalogUrl','')?'Sin configurar':c.measured?c.status+' · '+c.latencyMs+' ms':c.playback.failures?c.status+' · '+c.playback.failures+' fallos de reproducción':c.playback.starts?'Reproducciones iniciadas: '+c.playback.starts:'Catálogo configurado · reproducción sin comprobar en esta sesión','caption')]})),
    txt('Xuper · primera tanda','h3'),...H_PHASE_ONE.map(x=>txt(x.name+': '+x.status+'. '+x.note,'caption')),
    {type:'settings',keys:['ownMovies','ownLive','catalogUrl','authorizedHosts'],onSaved:'settingsSaved'},
    txt('Reproducción e idiomas','h3'),{type:'settings',keys:['quality','audioLanguage','subtitleLanguage','networkMetadata','metadataEnabled','verifyStreams','cacheMinutes','concurrency'],onSaved:'settingsSaved'},
    txt('Diagnóstico local','h3'),txt(report.network.active+' solicitudes activas · '+report.network.queued+' en cola. '+report.cache.entries+' entradas de caché.','caption'),
    {type:'settings',keys:['selfcheck','clearCache','clearLogs','resetConnectors','disableCatalog']},
    button('Borrar vistos recientes','clearRecent',undefined,{confirm:'¿Borrar únicamente los recientes de Hydra?'}),
    txt('No hay envíos de diagnósticos, Telegram, anuncios ni aplicaciones externas obligatorias. El estado del conector no garantiza cada copia.','caption'),
    {type:'TextButton',labelText:'Abrir catálogo clásico de Kino',onPressed:{go:{section:true}}}
  ],{front:true});
}
function hSearchPage(ctx) {
  const v=ctx.state?.view||{}, search=ctx.state?.search||{};
  const nodes=[{type:'TextField',key:'query',labelText:'Título o nombre alternativo',hintText:'Por ejemplo: Sintel',value:search.q||'',maxLength:100,onSubmitted:'search',trailingIcon:'search',trailingLabel:'Buscar',onTrailingTap:'search'},
    {type:'Row',stackOnNarrow:true,gap:12,children:[
      {type:'DropdownButton',key:'kind',labelText:'Contenido',value:search.kind||'all',options:[{value:'all',label:'Todo'},{value:'movie',label:'Películas'},{value:'series',label:'Series'},{value:'live',label:'En vivo'}]},
      {type:'DropdownButton',key:'source',labelText:'Fuente',value:search.source||'all',options:[{value:'all',label:'Todas'},{value:'blender',label:'Blender'},{value:'personal',label:'Personal'},{value:'catalog',label:'Mi catálogo'},{value:'nasa',label:'NASA'},{value:'premiumtv',label:'PremiumTV · selección'}]},
      {type:'DropdownButton',key:'sort',labelText:'Orden',value:search.sort||'relevance',options:[{value:'relevance',label:'Relevancia'},{value:'newest',label:'Año disponible'},{value:'title',label:'Título A–Z'}]}
    ]},button('Buscar','search')];
  if(v.search&&v.q) nodes.push(txt(v.total+' resultados para «'+v.q+'»','caption'),...hGridNodes(v));
  else nodes.push({type:'emptyState',title:'Encuentra tu próxima historia',text:'Busca únicamente entre los títulos disponibles en tus fuentes.'});
  return hFrame(ctx,'Buscar',nodes,{nav:false});
}
function hGridNodes(v) {
  if (!v.items?.length) return [{type:'emptyState',title:'Sin resultados disponibles',text:'Prueba otro título o revisa las fuentes configuradas.'}];
  return [{type:'GridView',columns:{compact:2,medium:3,expanded:5},gap:12,children:v.items.map(item=>hTile(item))},
    {type:'Row',mainAxisAlignment:'spaceBetween',children:[button('Anterior','page','-1',{enabled:v.page>0}),txt((v.page+1)+' / '+Math.max(1,Math.ceil(v.total/H_PAGE)),'caption'),button('Siguiente','page','1',{enabled:(v.page+1)*H_PAGE<v.total})]}];
}
function hDetailPage(ctx) {
  const d=ctx.state?.detail;
  if(!d||d.ref!==ctx.route?.params?.ref) return hFrame(ctx,'Ficha',[{type:'emptyState',title:'Ficha no disponible',text:'Vuelve al catálogo y abre de nuevo este título.'}],{nav:false});
  const favorite=hLibrary().favorites.includes(d.ref), nodes=[
    {type:'heroCard',title:d.title,text:[d.year,d.runtimeMinutes?Math.round(d.runtimeMinutes)+' min':null,d.source].filter(Boolean).join(' · '),image:d.backdrop||d.poster,height:{compact:240,expanded:320},buttons:[
      {type:'ElevatedButton',labelText:d.kind==='series'?'Ver episodios':'Reproducir',icon:'play',onPressed:{event:'play',arg:d.ref}},
      {type:'TextButton',labelText:favorite?'Quitar favorito':'Guardar favorito',icon:'heart',onPressed:{event:'favorite',arg:d.ref}}
    ]},txt('Sobre la obra','h3'),txt(d.overview||'La fuente no proporciona una sinopsis.'),
    ...(d.directors?.length?[txt('Dirección: '+d.directors.join(', '),'caption')]:[]),
    ...(d.kind!=='series'?[button('Elegir fuente de reproducción','sourcesFor',d.ref)]:[])
  ];
  if(d.options?.length) nodes.push(txt('Copias declaradas por la fuente','h3'),txt('La disponibilidad puede cambiar. Resolución y códec no se deducen del nombre del archivo.','caption'),...d.options.map((o,i)=>button(o.label||'Copia '+(i+1),'playCopy',o.ref,{icon:'play'})));
  if(d.episodes?.length) nodes.push(txt('Episodios de la colección','h3'),...d.episodes.slice(0,12).map(e=>txt('T'+e.season+' · E'+e.number+' · '+e.title+(e.note?' · '+e.note:''),'p',{canRequestFocus:true})),button('Abrir todos los episodios en Kino','play',d.ref));
  if(d.cast?.length) nodes.push(txt('Reparto de la obra','h3'),txt('Créditos generales; no identifica quién aparece en una escena.','caption'),{type:'Row',wrap:true,gap:12,children:d.cast.slice(0,6).map((a,i)=>({type:'Card',width:120,children:[...(a.photo?[{type:'Image',url:a.photo,aspect:'1:1',fit:'cover',alt:a.name}]:[]),txt(a.name,'label',{maxLines:2}),txt(a.character||'Personaje no informado','caption',{maxLines:2})]}))});
  if(d.sourceUrl) nodes.push({type:'TextButton',labelText:'Publicación de origen',icon:'open_in_new',onPressed:{go:{url:{href:d.sourceUrl,title:d.title}}}});
  return hFrame(ctx,d.title,nodes,{nav:false});
}
export async function hScreen(ctx={}) {
  const route=ctx.route?.name||'main', view=ctx.state?.view;
  if(route==='detail') return hDetailPage(ctx);
  if(route==='search') return hSearchPage(ctx);
  if(view?.tab==='sources') return hSourcesPage(ctx);
  if(!view||view.signature!==hSettingsKey()) return hFrame(ctx,'RetroKino Hydra',[{type:'Skeleton',height:240,lines:3},txt('Preparando tu biblioteca…','caption')],{front:true});
  if(view.tab!=='home') return hFrame(ctx,view.tab==='movies'?'Películas':view.tab==='series'?'Series y colecciones':view.collection==='recent'?'Vistos recientemente':'Tus favoritos',[txt(view.total+' títulos disponibles','caption'),...hGridNodes(view)],{front:true});
  const hero=view.featured, children=[];
  if(hero) children.push({type:'heroCard',title:hero.title,text:hero.overview,image:hero.backdrop||hero.poster,height:{compact:240,expanded:320},buttons:[{type:'ElevatedButton',labelText:'Reproducir',icon:'play',onPressed:{event:'play',arg:hero.ref}},{type:'TextButton',labelText:'Ver ficha',icon:'info',onPressed:{event:'detail',arg:hero.ref}}]});
  children.push(txt(view.counts.movies+' películas · '+view.counts.series+' colecciones · '+view.counts.live+' canales configurados','caption',{color:'muted'}),...view.rails.map(hRail));
  if(!view.rails.length) children.push({type:'emptyState',title:'Añade tu biblioteca',text:'Abre Fuentes para configurar contenido autorizado.'});
  return hFrame(ctx,'RetroKino Hydra',children,{front:true});
}
async function hDetail(ref,budget) {
  if(!hValidRef(ref)) throw hError('not_found','Título no disponible.');
  const item=await hFind(ref,{budget}); if(!item) throw hError('not_found','Título no disponible.');
  const meta=await hCineInfo(item,budget), base=hUiCard(item);
  const list=item.ref==='caminandes'?EPISODES:(item.episodes||[]);
  return hBoundState({...base,...(hPicture(item.backdrop)?{backdrop:item.backdrop}:{}),overview:hText(meta.overview||item.summary,1400),directors:(meta.directors||[]).slice(0,3),
    cast:(meta.cast||[]).slice(0,6).map(a=>({...a,...(hPicture(a.photo)?{photo:a.photo}:{photo:undefined})})),
    sourceUrl:hSecure(item.sourceUrl)?.href,episodes:item.kind==='series'?list.slice(0,12).map(e=>({season:e.season,number:e.number,title:hText(e.title,100),...(e.availabilityNote?{note:hText(e.availabilityNote,100)}:{})})):[],options:[]});
}
function hGo(item,ref=item.ref) { return {play:{id:item.id||item.ref,ref,title:item.title,kind:item.kind==='series'?'series':item.kind==='live'?'live':'movie'}}; }
export async function hScreenEvent(ctx={}) {
  const {name,arg,value,state={}}=ctx, budget=hBegin('resolve');
  try {
    if(name==='back') return {route:{pop:true}};
    if(name==='searchOpen') return {route:{push:'search'},state:{search:{q:'',kind:'all',source:'all',sort:'relevance'}}};
    if(name==='clearRecent') {hClearRecent();return {toast:'Recientes de Hydra eliminados.',state:{view:await hScreenView(state.view||{},budget)}};}
    if(name==='open'||name==='reload'||name==='settingsSaved') {
      if(ctx.route?.name==='detail') return {state:{detail:await hDetail(ctx.route.params?.ref,budget)}};
      return {state:{view:await hScreenView(state.view||{},budget),detail:null}};
    }
    if(name==='nav') {const tab=H_TABS.includes(value)?value:'home';return {state:{view:tab==='sources'?{...(state.view||{}),tab}:await hScreenView({tab},budget)}};}
    if(name==='category') {
      if(arg==='recent') return {state:{view:await hScreenView({tab:'saved',collection:'recent'},budget)}};
      if(['own','live','education','documentaries'].includes(arg)) return {go:{browse:{ref:arg}}};
      return {state:{view:await hScreenView({tab:arg==='saved'?'saved':arg==='series'?'series':'movies'},budget)}};
    }
    if(name==='search') {
      const inputs=state.inputs||{},q=hText(typeof value==='string'?value:inputs.query,100);
      const search={q,kind:inputs.kind||'all',source:inputs.source||'all',sort:inputs.sort||'relevance'};
      return {state:{search,view:await hScreenView({...search,search:true},budget)}};
    }
    if(name==='page') return {state:{view:await hScreenView({...state.view,page:(state.view?.page||0)+(arg==='-1'?-1:1)},budget)}};
    if(name==='detail') {const detail=await hDetail(arg,budget);return {route:{push:'detail',params:{ref:arg}},state:{detail}};}
    if(name==='favorite') {
      const item=await hFind(arg,{budget});if(!item) throw hError('not_found','Título no disponible.');
      const added=hFavorite(item.ref);return {toast:added?'Guardado en favoritos.':'Eliminado de favoritos.',state:{view:await hScreenView(state.view||{},budget)}};
    }
    if(name==='sourcesFor') {
      if(state.detail?.ref!==arg) throw hError('not_found','Abre primero la ficha.');
      const options=await hSourceOptions(arg,budget);return {state:{detail:{...state.detail,options:options.map(o=>({ref:o.ref,label:hText(o.label,48)}))}},toast:options.length+' copias declaradas.'};
    }
    if(name==='play'||name==='playCopy') {
      const base=name==='playCopy'&&typeof arg==='string'&&/^copy:[a-z0-9._~-]+:[a-f0-9]{16}$/.test(arg)?arg.split(':')[1]:arg;
      if(!hValidRef(base)) throw hError('not_found','Referencia no disponible.');
      if(name==='playCopy'&&!state.detail?.options?.some(o=>o.ref===arg)) throw hError('not_found','Vuelve a elegir una copia de la ficha.');
      const item=await hFind(base,{budget});if(!item||item.kind==='episode') throw hError('not_found','Abre los episodios desde su colección.');
      return {go:hGo(item,arg)};
    }
    return null;
  } catch(e) { return {toast:hText(e?.userMessage,160)||'No se pudo completar la operación. Revisa las fuentes.'}; }
}
