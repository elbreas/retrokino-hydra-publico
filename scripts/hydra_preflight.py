#!/usr/bin/env python3
"""Offline, read-only Hydra package audit. Integrity is not proof of publisher identity."""
import argparse
import datetime
import hashlib
import io
import json
import re
import stat
import struct
import zipfile
from pathlib import Path, PurePosixPath

MAX_PACKAGE = 8 * 1024 * 1024
MAX_ENTRY = 1024 * 1024
ALLOWED_CAPS = {'home', 'browse', 'search', 'episodes', 'resolve', 'channels', 'scopedSearch', 'screen'}
FIXED_HOSTS = ['video.blender.org', 'upload.wikimedia.org', 'images-assets.nasa.gov', 'dwamdstream104.akamaized.net']
FORBIDDEN = {'telemetry', 'tracking', 'identity', 'schedule', 'browser', 'visualBrowser', 'fetchHosts', 'streamHosts', 'liveStreamHosts', 'externalResolver', 'jobs', 'enhancements', 'consumes', 'provides', 'secrets', 'nuvioRepos', 'resolveAhead'}

def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result: raise ValueError('Duplicate JSON key: ' + key)
        result[key] = value
    return result

def decode_json(data):
    def bad_constant(value): raise ValueError('Non-finite JSON: ' + value)
    return json.loads(data, object_pairs_hook=unique_object, parse_constant=bad_constant)

def audit(data, expected_sha256=None):
    errors, warnings = [], []
    digest = hashlib.sha256(data).hexdigest()
    result = {'sha256': digest, 'sizeBytes': len(data), 'errors': errors, 'warnings': warnings}
    try:
        if expected_sha256 and digest != expected_sha256.lower(): errors.append('SHA-256 externo no coincide.'); return result
        if len(data) > MAX_PACKAGE or not data.startswith(b'PK\x03\x04'): errors.append('Paquete ZIP inválido o superior a 8 MiB.'); return result
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            entries = z.infolist(); names = [x.filename for x in entries]
            if len(entries) > 8 or sum(x.file_size for x in entries) > MAX_PACKAGE: errors.append('Demasiadas entradas o expansión superior a 8 MiB.'); return result
            if len({x.casefold() for x in names}) != len(names): errors.append('Rutas duplicadas o colisiones de mayúsculas.')
            for entry in entries:
                p = PurePosixPath(entry.filename)
                if p.is_absolute() or '..' in p.parts or '\\' in entry.filename or ':' in entry.filename or entry.filename.startswith('./') or entry.is_dir() or stat.S_ISLNK(entry.external_attr >> 16): errors.append('Ruta insegura.')
                if entry.flag_bits & 1 or entry.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED): errors.append('Cifrado o compresión no admitida.')
            if errors: return result
            for name in ['kino-plugin.json', 'plugin.js', 'kino-export.json']:
                if name not in names: errors.append('Falta ' + name)
            if errors: return result
            if z.getinfo('kino-plugin.json').file_size > 16384 or z.getinfo('kino-export.json').file_size > 16384 or z.getinfo('plugin.js').file_size > MAX_ENTRY: errors.append('Archivo supera límites de Kino.'); return result
            manifest = decode_json(z.read('kino-plugin.json')); export = decode_json(z.read('kino-export.json'))
            if not isinstance(manifest, dict) or not isinstance(export, dict): errors.append('Manifiestos no son objetos.'); return result
            result['manifest'] = {k: manifest.get(k) for k in ['id', 'version', 'apiVersion', 'hosts', 'capabilities']}
            if manifest.get('id') != 'retrokino-hydra': errors.append('ID ajeno a Hydra.')
            if not isinstance(manifest.get('name'), str) or not 1 <= len(manifest['name']) <= 40: errors.append('Nombre inválido.')
            if not re.fullmatch(r'(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)', str(manifest.get('version', ''))): errors.append('Versión semántica inválida.')
            if type(manifest.get('apiVersion')) is not int or manifest['apiVersion'] not in (8, 9, 19): errors.append('API fuera de los perfiles Hydra comprobados (8/9/19).')
            if manifest.get('apiVersion') == 19:
                screen = manifest.get('screen')
                if 'screen' not in manifest.get('capabilities', []) or screen != {'label':'Hydra','icon':'movie','menuOpens':'screen','opensFrom':['menu','settings'],'settingsIn':'both'}: errors.append('Pantalla fuera del perfil Hydra Sunny.')
            elif manifest.get('screen') or 'screen' in manifest.get('capabilities', []): errors.append('Pantalla no admitida en perfil legado.')
            if manifest.get('panel') and manifest.get('apiVersion', 0) < 9: errors.append('Panel requiere API 9.')
            if manifest.get('entry') != 'plugin.js': errors.append('Entrada inesperada.')
            if manifest.get('hosts') != FIXED_HOSTS: errors.append('Dominios no coinciden con perfil explícito.')
            caps = manifest.get('capabilities')
            if not isinstance(caps, list) or not all(isinstance(x, str) for x in caps) or len(set(caps)) != len(caps) or set(caps) - ALLOWED_CAPS or 'resolve' not in caps: errors.append('Capacidades fuera del perfil mínimo.')
            for key in FORBIDDEN:
                if manifest.get(key): errors.append('Permiso/campo no autorizado en perfil base: ' + key)
            if manifest.get('discoverable') is not False: warnings.append('No declara discoverable: false.')
            if manifest.get('signature'): warnings.append('Firma presente: validar criptográficamente con SDK y repo; este preflight no certifica su autor.')
            else: warnings.append('Paquete local sin firma de autor. SHA-256 solo comprueba integridad.')
            settings = manifest.get('settings', [])
            if not isinstance(settings, list): errors.append('Ajustes inválidos.'); settings = []
            if sum(s.get('type') not in ('section', 'status', 'action', 'link', 'help', 'qr') for s in settings if isinstance(s, dict)) > 12: errors.append('Más de 12 ajustes con valor.')
            if sum(s.get('type') in ('section', 'status', 'action', 'link', 'help', 'qr') for s in settings if isinstance(s, dict)) > 16: errors.append('Demasiados ajustes decorativos.')
            for s in settings:
                if not isinstance(s, dict) or not re.fullmatch(r'[a-z][a-zA-Z0-9_]{0,31}', str(s.get('key', ''))): errors.append('Clave de ajuste inválida.'); continue
                if not 1 <= len(str(s.get('label', ''))) <= 40: errors.append('Etiqueta de ajuste fuera de límite.')
                if len(str(s.get('hint', ''))) > (300 if s.get('type') == 'section' else 80): errors.append('Ayuda de ajuste fuera de límite.')
                if s.get('type') == 'list' and (not 1 <= len(s.get('fields', [])) <= 4 or not 1 <= s.get('max', 20) <= 50): errors.append('Lista fuera de límites.')
            expected_names = {'kino-plugin.json', 'plugin.js', 'kino-export.json'}
            if manifest.get('icon'):
                icon = manifest['icon']; expected_names.add(icon)
                if icon not in names or not icon.endswith('.png') or z.getinfo(icon).file_size > 131072: errors.append('Icono PNG inválido.')
                else:
                    raw = z.read(icon)
                    if len(raw) < 24 or raw[:8] != b'\x89PNG\r\n\x1a\n' or raw[12:16] != b'IHDR': errors.append('Cabecera PNG inválida.')
                    else:
                        width, height = struct.unpack('>II', raw[16:24])
                        if not 1 <= width <= 4096 or not 1 <= height <= 4096: errors.append('Dimensiones PNG inválidas.')
            if set(names) != expected_names: errors.append('El paquete contiene archivos no declarados o faltantes.')
            if type(export.get('format')) is not int or export.get('format') != 1 or export.get('pluginId') != manifest.get('id') or export.get('version') != manifest.get('version') or export.get('name') != manifest.get('name'): errors.append('Exportación no corresponde al manifiesto.')
            try:
                if not isinstance(export.get('exportedAt'), str): raise ValueError('not string')
                datetime.datetime.fromisoformat(export['exportedAt'].replace('Z', '+00:00'))
            except (KeyError, TypeError, ValueError): errors.append('exportedAt no es una fecha ISO-8601.')
            files = export.get('files')
            if not isinstance(files, dict) or set(files) != expected_names - {'kino-export.json'}: errors.append('Inventario de hashes incompleto o incorrecto.')
            else:
                for name, expected in files.items():
                    if not isinstance(expected, str) or not re.fullmatch('[a-f0-9]{64}', expected) or hashlib.sha256(z.read(name)).hexdigest() != expected: errors.append('Hash interno no coincide: ' + name)
            source = z.read('plugin.js').decode('utf-8')
            if re.search(r'^\s*import\s|\bimport\s*\(', source, re.M): errors.append('El entry debe ser un único módulo sin imports.')
            if re.search(r'\beval\s*\(|\bnew\s+Function\s*\(|kino\.(?:identity|browser|visualBrowser|plugins|ws)\b', source): errors.append('Patrón de ejecución/permiso fuera de perfil.')
            result['files'] = len(entries)
    except (OSError, ValueError, TypeError, KeyError, RuntimeError, RecursionError, OverflowError, zipfile.BadZipFile, NotImplementedError) as exc:
        errors.append('No se pudo validar el paquete: ' + type(exc).__name__)
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__); parser.add_argument('package', nargs='?'); parser.add_argument('--sha256'); parser.add_argument('--selftest', action='store_true'); args = parser.parse_args()
    if args.selftest:
        import subprocess
        import sys
        return subprocess.run([sys.executable, '-m', 'unittest', 'discover', '-s', 'tests', '-p', '*_test.py'], cwd=Path(__file__).resolve().parent.parent).returncode
    if not args.package: parser.error('Indica el paquete o --selftest')
    path = Path(args.package)
    if path.stat().st_size > MAX_PACKAGE: print('Paquete superior a 8 MiB.'); return 1
    result = audit(path.read_bytes(), args.sha256); print(json.dumps(result, ensure_ascii=False, indent=2)); return int(bool(result['errors']))

if __name__ == '__main__': raise SystemExit(main())
