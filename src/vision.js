// File names are never evidence of resolution, HDR, codec or language.
import { hNumber, hText, hLang } from './util.js';
export function hVision(raw, provenance = 'provider') {
  if (!raw || typeof raw !== 'object') return undefined;
  const out = { notes: [provenance === 'player' ? 'Estadísticas del reproductor.' : 'Datos declarados por la fuente; sin análisis binario independiente.'] };
  const size = hNumber(raw.sizeBytes, 1, Number.MAX_SAFE_INTEGER); if (size) out.sizeBytes = size;
  if (['mp4', 'webm', 'hls', 'matroska'].includes(raw.container)) out.container = raw.container;
  const video = {}, v = raw.video || {};
  for (const [key, min, max] of [['width', 1, 16384], ['height', 1, 8640], ['fps', 1, 240], ['bitDepth', 8, 16]]) { const n = hNumber(v[key], min, max); if (n) video[key] = n; }
  if (['h264', 'h265', 'hevc', 'av1', 'vp9', 'vp8'].includes(String(v.codec).toLowerCase())) video.codec = v.codec.toLowerCase();
  if (typeof v.hdr === 'boolean') video.hdr = v.hdr;
  if (Object.keys(video).length) out.video = video;
  if (Array.isArray(raw.audio)) out.audio = raw.audio.slice(0, 12).map(a => ({ language: hLang(a?.language), ...(hText(a?.codec, 24) ? { codec: hText(a.codec, 24) } : {}), ...(hNumber(a?.channels, 1, 32) ? { channels: a.channels } : {}) }));
  return Object.keys(out).length > 1 ? out : undefined;
}
export function hTechnical(stats) {
  const parts = [];
  if (hNumber(stats?.height, 1, 8640)) parts.push((hNumber(stats.width, 1, 16384) ? stats.width + ' × ' : '') + stats.height);
  if (hText(stats?.videoCodec, 30)) parts.push(hText(stats.videoCodec, 30));
  if (hText(stats?.audioCodec, 30)) parts.push(hText(stats.audioCodec, 30));
  if (hNumber(stats?.bitrateKbps, 1, 1000000)) parts.push(Math.round(stats.bitrateKbps) + ' kb/s');
  return parts.length ? parts.join(' · ') : 'El reproductor todavía no informa características técnicas.';
}
