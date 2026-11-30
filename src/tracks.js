import { hLang, hText } from './util.js';
import { hTrackUrl } from './shield.js';
export function hLanguageRank(lang, preferred) {
  if (preferred === 'original') return 0;
  if (lang === preferred) return 0;
  if (preferred === 'es-419' && /^es-(419|MX|CL|AR|CO|PE|VE|UY|BO|EC|PY|CR|PA|GT|HN|NI|SV|DO|PR)$/i.test(lang)) return 1;
  if (lang === 'es' && preferred.startsWith('es')) return 2;
  if (lang.split('-')[0] === preferred.split('-')[0]) return 3;
  return lang === 'und' ? 9 : 5;
}
export function hTracks(list, item, hosts, type, preferred) {
  if (!Array.isArray(list) || (type === 'subs' && preferred === 'off')) return [];
  return list.slice(0, 30).flatMap(track => {
    if (!track || track.contentId !== item.externalId) return [];
    if (item.kind === 'episode' && (track.season !== item.season || track.episode !== item.number)) return [];
    if ((track.edition || '') !== (item.edition || '')) return [];
    const ext = type === 'subs' ? ['.srt', '.vtt'] : ['.m4a', '.mp3', '.aac', '.ogg', '.opus', '.flac', '.wav', '.webm'];
    const url = hTrackUrl(track.url, hosts, ext); if (!url) return [];
    const lang = hLang(track.lang);
    return [{ lang, url, ...(type === 'subs' ? { format: new URL(url).pathname.toLowerCase().endsWith('.srt') ? 'srt' : 'vtt' } : { label: hText(track.label, 48) || lang }) }];
  }).sort((a, b) => hLanguageRank(a.lang, preferred) - hLanguageRank(b.lang, preferred)).filter((x, i, a) => a.findIndex(y => y.url === x.url) === i).slice(0, 12);
}
