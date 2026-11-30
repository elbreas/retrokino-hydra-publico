import hashlib
import importlib.util
import io
import json
import unittest
import warnings
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('hydra_preflight', ROOT / 'scripts/hydra_preflight.py')
module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)

class PreflightTests(unittest.TestCase):
    def package(self, mutate=None, entries=None, export_mutate=None):
        m = json.loads((ROOT / 'kino-plugin.json').read_text())
        if mutate: mutate(m)
        files = {'kino-plugin.json': json.dumps(m).encode(), 'plugin.js': (ROOT / 'plugin.js').read_bytes(), 'icon.png': (ROOT / 'icon.png').read_bytes()}
        export = {'format': 1, 'pluginId': m['id'], 'name': m['name'], 'version': m['version'], 'exportedAt': '2026-11-30T00:00:00Z', 'originalAddress': None, 'files': {n: hashlib.sha256(v).hexdigest() for n, v in files.items()}}
        if export_mutate: export_mutate(export)
        files['kino-export.json'] = json.dumps(export).encode()
        output = io.BytesIO()
        with warnings.catch_warnings():
            warnings.simplefilter('ignore')
            with zipfile.ZipFile(output, 'w') as z:
                for n, data in files.items(): z.writestr(n, data)
                for n, data in entries or []: z.writestr(n, data)
        return output.getvalue()

    def test_actual_package(self):
        version = json.loads((ROOT / 'kino-plugin.json').read_text())['version']
        path = ROOT / ('dist/retrokino-hydra-' + version + '.kinoplugin')
        self.assertEqual(module.audit(path.read_bytes())['errors'], [])
        with zipfile.ZipFile(path) as z:
            for name in ['plugin.js', 'kino-plugin.json', 'icon.png']: self.assertEqual(z.read(name), (ROOT / name).read_bytes())

    def test_baseline(self): self.assertEqual(module.audit(self.package())['errors'], [])
    def test_screen_missing(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.pop('screen')))['errors'])
    def test_screen_unexpected_scope(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x['screen'].update(every={'id':'tick','ms':1000})))['errors'])
    def test_screen_missing_capability(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x['capabilities'].remove('screen')))['errors'])
    def test_not_zip(self): self.assertTrue(module.audit(b'invalid')['errors'])
    def test_external_hash(self): self.assertTrue(module.audit(self.package(), '0' * 64)['errors'])
    def test_internal_tamper(self): self.assertTrue(module.audit(self.package(export_mutate=lambda x: x['files'].update({'plugin.js': '0' * 64})))['errors'])
    def test_missing_hash(self): self.assertTrue(module.audit(self.package(export_mutate=lambda x: x['files'].pop('icon.png')))['errors'])
    def test_wrong_export_id(self): self.assertTrue(module.audit(self.package(export_mutate=lambda x: x.update(pluginId='foreign')))['errors'])
    def test_bad_date(self): self.assertTrue(module.audit(self.package(export_mutate=lambda x: x.update(exportedAt='yesterday')))['errors'])
    def test_date_type(self): self.assertTrue(module.audit(self.package(export_mutate=lambda x: x.update(exportedAt=123)))['errors'])
    def test_bool_format(self): self.assertTrue(module.audit(self.package(export_mutate=lambda x: x.update(format=True)))['errors'])
    def test_duplicate_json_key(self):
        with self.assertRaises(ValueError): module.decode_json('{"id":1,"id":2}')
    def test_nonfinite_json(self):
        with self.assertRaises(ValueError): module.decode_json('{"x":NaN}')
    def test_zip_traversal(self): self.assertTrue(module.audit(self.package(entries=[('../pwn', b'x')]))['errors'])
    def test_absolute(self): self.assertTrue(module.audit(self.package(entries=[('/tmp/pwn', b'x')]))['errors'])
    def test_backslash(self): self.assertTrue(module.audit(self.package(entries=[('..\\pwn', b'x')]))['errors'])
    def test_collision(self): self.assertTrue(module.audit(self.package(entries=[('PLUGIN.JS', b'x')]))['errors'])
    def test_duplicate(self): self.assertTrue(module.audit(self.package(entries=[('plugin.js', b'x')]))['errors'])
    def test_apk_payload(self): self.assertTrue(module.audit(self.package(entries=[('install.apk', b'x')]))['errors'])
    def test_unknown_payload(self): self.assertTrue(module.audit(self.package(entries=[('tracking.js', b'x')]))['errors'])
    def test_forbidden_capability(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x['capabilities'].append('identity')))['errors'])
    def test_hosts(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.update(hosts=['127.0.0.1'])))['errors'])
    def test_browser(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.update(browser=True)))['errors'])
    def test_fetch_any(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.update(fetchHosts='any')))['errors'])
    def test_api_mismatch(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.update(apiVersion=8)))['errors'])
    def test_api_bool(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.update(apiVersion=True)))['errors'])
    def test_entry(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.update(entry='../plugin.js')))['errors'])
    def test_semver(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x.update(version='1.0.0-final')))['errors'])
    def test_settings_cap(self): self.assertTrue(module.audit(self.package(mutate=lambda x: x['settings'].append({'key': 'extra', 'label': 'Extra', 'type': 'text'})))['errors'])
    def test_signature_warning(self): self.assertTrue(any('Firma' in s for s in module.audit(self.package(mutate=lambda x: x.update(signature={'authorKey': 'x'})))['warnings']))

if __name__ == '__main__': unittest.main()
