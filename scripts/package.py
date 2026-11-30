#!/usr/bin/env python3
"""Reproducible local .kinoplugin; no signing identity is invented."""
import datetime
import hashlib
import json
import os
import zipfile
from pathlib import Path
from hydra_preflight import audit

ROOT = Path(__file__).resolve().parent.parent

def make_package():
    manifest = json.loads((ROOT / 'kino-plugin.json').read_text())
    out = ROOT / 'dist'; out.mkdir(exist_ok=True)
    names = ['kino-plugin.json', manifest['entry'], manifest['icon']]
    epoch = int(os.environ.get('SOURCE_DATE_EPOCH', '1795996800'))
    when = datetime.datetime.fromtimestamp(epoch, datetime.timezone.utc)
    meta = {'format': 1, 'exportedAt': when.isoformat().replace('+00:00', 'Z'), 'pluginId': manifest['id'], 'name': manifest['name'], 'version': manifest['version'], 'originalAddress': None, 'kinoVersion': '0.9.93', 'files': {n: hashlib.sha256((ROOT / n).read_bytes()).hexdigest() for n in names}}
    path = out / ('retrokino-hydra-' + manifest['version'] + '.kinoplugin')
    with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name in names + ['kino-export.json']:
            info = zipfile.ZipInfo(name, when.timetuple()[:6]); info.compress_type = zipfile.ZIP_DEFLATED; info.external_attr = 0o100644 << 16
            data = json.dumps(meta, ensure_ascii=False, indent=2).encode() + b'\n' if name == 'kino-export.json' else (ROOT / name).read_bytes()
            z.writestr(info, data, compresslevel=9)
    result = audit(path.read_bytes()); (ROOT / 'evidence/preflight.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    if result['errors']: raise ValueError(result['errors'])
    print(path.name, path.stat().st_size, result['sha256']); return path

if __name__ == '__main__': make_package()
