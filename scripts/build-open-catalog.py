#!/usr/bin/env python3
"""Build a bounded first-party metadata snapshot from retained Blender API responses.
No videos are downloaded or bundled. Unknown licence/year fields remain unknown.
"""
import json
from pathlib import Path
from urllib.parse import urlsplit
ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'evidence/network'
EXTRAS = [
    ('hero', 'HERO', '3eb93cab-79a2-4fd5-a636-d42e5c59ddea', 'Demostración narrativa de animación 2D realizada con Grease Pencil.'),
    ('singularity', 'Singularity', '1ba07bbb-1456-4293-99a6-833fa450eda0', 'Una aventura espacial con un estilo de animación pictórico.'),
    ('charge', 'Charge', '04da454b-9893-4184-98f3-248d00625efe', 'Una historia animada de ciencia ficción, robots y energía.'),
    ('coffee', 'Coffee Run', 'ff8fe61b-026f-4f07-b66b-2a790d6f6ab1', 'Recuerdos y emociones recorren un viaje animado.'),
    ('dream', 'Elephants Dream', 'cccc3e60-0291-4ecc-aa56-39b2e2c7d0d5', 'Dos personajes recorren un mundo mecánico surrealista.'),
    ('cosmos', 'Cosmos Laundromat', 'f507dfdc-e73e-45a4-9778-d758cbe1ce96', 'Un encuentro extraño transforma la vida de un habitante de una isla.'),
    ('glass', 'Glass Half', '64222c8a-c4c7-4b3b-9850-7fb2078edcf6', 'Dos visitantes de un museo discrepan sobre lo que ven.'),
    ('agent327', 'Agent 327: Operation Barbershop', '264ff760-803e-430e-8d81-15648e904183', 'Un agente secreto investiga una peculiar barbería.'),
    ('dweebs', 'The Daily Dweebs', '7b2eff2a-35f2-4403-9d88-d0dd6e4b5ba1', 'Una breve comedia animada creada por Blender Animation Studio.'),
]
def admit(url):
    u = urlsplit(url)
    if u.scheme != 'https' or u.hostname != 'video.blender.org' or u.username or u.password or u.query or u.fragment or u.port:
        raise ValueError('Unexpected source address')
    return url

assets = {}
for row in json.loads((SOURCE / 'metadata-index.json').read_text()):
    if row.get('error'): raise ValueError(row)
    d = json.loads((SOURCE / (row['uuid'] + '.json')).read_text())
    files = []
    for f in d.get('files', []):
        height = f.get('resolution', {}).get('id')
        if not isinstance(height, int) or height < 144 or height > 4320 or not f.get('fileUrl', '').endswith('.mp4'): continue
        files.append({'url': admit(f['fileUrl']), 'height': height, 'label': str(height)+'p · Blender', 'sizeBytes': f.get('size')})
    if not files: raise ValueError('No direct MP4 files: ' + row['uuid'])
    assets[row['uuid']] = {'poster': admit('https://video.blender.org' + d['thumbnailPath']), 'backdrop': admit('https://video.blender.org' + d['previewPath']), 'runtimeMinutes': round(d['duration']/60, 2), 'sourceUrl': admit(d['url']), 'files': files[:8]}
    if d.get('originallyPublishedAt'): assets[row['uuid']]['year'] = d['originallyPublishedAt'][:4]
extra = [{'id': ref, 'title': title, 'uuid': uid, 'summary': summary} for ref,title,uid,summary in EXTRAS]
text = '// First-party API snapshot, 2026-11-30. Images are official frames; media specs are provider-declared.\n'
text += 'export const H_ARTWORK = ' + json.dumps(assets,ensure_ascii=False,separators=(',',':')) + ';\n'
text += 'export const H_EXTRA_FILMS = ' + json.dumps(extra,ensure_ascii=False,separators=(',',':')) + ';\n'
(ROOT / 'src/artwork.js').write_text(text)
print('Built', len(assets), 'metadata records and', len(extra), 'additional films')
