#!/usr/bin/env python3
"""Opt-in development network check of built-in public sources. Never downloads full films."""
import concurrent.futures
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs): return None

def check(item):
    url, method = item['url'], item['method']; started = time.monotonic(); hops = []
    result = {'ref': item['ref'], 'kind': item['kind'], 'method': method, 'initialPath': urllib.parse.urlsplit(url)._replace(query='', fragment='').geturl()}
    try:
        opener = urllib.request.build_opener(NoRedirect)
        for attempt in range(4):
            headers = {'Accept': 'application/json' if item['kind'] == 'metadata' else '*/*'}
            if item['kind'] == 'media' and method == 'GET': headers['Range'] = 'bytes=0-1023'
            try: response = opener.open(urllib.request.Request(url, method=method, headers=headers), timeout=12)
            except urllib.error.HTTPError as e:
                if e.code not in (301, 302, 303, 307, 308): raise
                dest = urllib.parse.urljoin(url, e.headers.get('Location', '')); u = urllib.parse.urlsplit(dest)
                if u.scheme != 'https' or u.hostname not in ['video.blender.org', 'upload.wikimedia.org', 'images-assets.nasa.gov'] or u.username or u.password: raise ValueError('redirect outside explicit hosts')
                hops.append({'status': e.code, 'host': u.hostname}); url = dest; continue
            with response:
                result.update(status=response.status, redirects=hops, contentType=response.headers.get('Content-Type'), contentLength=response.headers.get('Content-Length'))
                if item['kind'] == 'metadata':
                    data = json.loads(response.read(524288)); result.update(title=data.get('name'), durationSeconds=data.get('duration'), license=data.get('licence'), files=[{'url': f.get('fileUrl'), 'height': f.get('resolution', {}).get('id'), 'sizeBytes': f.get('size')} for f in data.get('files', [])[:12]])
                elif method == 'GET':
                    sample = response.read(1024); result.update(sampleBytes=len(sample), containerSignature='mp4' if b'ftyp' in sample[:32] else 'webm' if sample[:4] == b'\x1aE\xdf\xa3' else 'unknown', contentRange=response.headers.get('Content-Range'))
                result['finalPath'] = urllib.parse.urlsplit(url)._replace(query='', fragment='').geturl()
                break
        else: result['error'] = 'redirect limit'
    except Exception as e:
        result['error'] = type(e).__name__; result['status'] = getattr(e, 'code', None)
    result['elapsedMs'] = round((time.monotonic() - started) * 1000)
    return result

root = Path(__file__).resolve().parent.parent
items = json.loads((root / 'evidence/network-input.json').read_text())
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: results = list(pool.map(check, items))
report = {'environment': 'Python urllib, development host; not Kino or Android. Media GET reads at most 1024 bytes; no decoding or full downloads.', 'checks': len(results), 'passedHttp2xx': sum(isinstance(r.get('status'), int) and 200 <= r['status'] < 300 and not r.get('error') for r in results), 'results': results}
(root / 'evidence/network-check.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'checks': report['checks'], 'passedHttp2xx': report['passedHttp2xx'], 'failed': [r for r in results if r.get('error')]}, ensure_ascii=False, indent=2))
