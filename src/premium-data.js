// First phase, explicit selection only. This is not the full community playlist.
export const H_PREMIUM_HOST = 'dwamdstream104.akamaized.net';
export const H_PREMIUM_ROOT = 'https://dwamdstream104.akamaized.net/hls/live/2015530/dwstream104/index.m3u8';
export const H_PREMIUM_M3U = '#EXTM3U\n#EXTINF:-1,DW Español\n'+H_PREMIUM_ROOT+'\n';
export const H_PHASE_ONE = [
 {id:'premiumtv',name:'PremiumTV',status:'Implementada experimental',note:'Una señal; requiere origen y confirmación ACTIVAR. La lista completa no está autorizada ni integrada.'},
 {id:'caracol',name:'Caracol / Ditu',status:'Bloqueada para esta entrega',note:'API respondió 403; requiere conservar permisos, región y DRM. Sin acceso aprobado en Hydra.'},
 {id:'tvenvivo',name:'TV en Vivo',status:'Pendiente',note:'Scraper identificado; falta acceso autorizado a las señales. No implementado.'},
 {id:'cablevisionhd',name:'CablevisionHD',status:'Pendiente',note:'Grilla e iframes identificados; derechos y orígenes no verificados. No implementado.'},
 {id:'futbollibre',name:'Fútbol Libre',status:'Pendiente',note:'Agendas y resolutores identificados; sin fuentes deportivas autorizadas verificadas. No implementado.'},
 {id:'deportv',name:'DeporTV',status:'Pendiente',note:'Agenda y cadenas de iframes identificadas; falta procedencia autorizada. No implementado.'}
];
