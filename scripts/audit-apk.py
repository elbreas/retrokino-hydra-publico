#!/usr/bin/env python3
"""Read-only Android binary XML inventory. Does not install or execute an APK."""
import hashlib
import json
import struct
import sys
import zipfile
from pathlib import Path

def u32(data, offset): return struct.unpack_from('<I', data, offset)[0]

def axml_elements(data):
    strings = []
    def s(index): return strings[index] if 0 <= index < len(strings) else None
    def length8(buf, pos):
        first = buf[pos]
        return ((first & 127) << 8 | buf[pos + 1], pos + 2) if first & 128 else (first, pos + 1)
    def length16(buf, pos):
        first = struct.unpack_from('<H', buf, pos)[0]
        return ((first & 32767) << 16 | struct.unpack_from('<H', buf, pos + 2)[0], pos + 4) if first & 32768 else (first, pos + 2)
    offset = 8
    while offset + 8 <= len(data):
        kind, header, size = struct.unpack_from('<HHI', data, offset)
        if size < 8 or offset + size > len(data): raise ValueError('Invalid AXML chunk')
        if kind == 1:
            count, flags, start = u32(data, offset + 8), u32(data, offset + 16), u32(data, offset + 20)
            for i in range(count):
                pos = offset + start + u32(data, offset + header + i * 4)
                if flags & 256:
                    _, pos = length8(data, pos); length, pos = length8(data, pos); strings.append(data[pos:pos + length].decode('utf-8', errors='replace'))
                else:
                    length, pos = length16(data, pos); strings.append(data[pos:pos + length * 2].decode('utf-16le', errors='replace'))
        elif kind == 0x102:
            tag = s(u32(data, offset + 20)); attr_start, attr_size, count = struct.unpack_from('<HHH', data, offset + 24)
            attrs = {}
            for i in range(count):
                pos = offset + 16 + attr_start + i * attr_size
                name, raw = s(u32(data, pos + 4)), u32(data, pos + 8)
                value_type, value = data[pos + 15], u32(data, pos + 16)
                parsed = s(raw) if raw != 0xffffffff else s(value) if value_type == 3 else bool(value) if value_type == 0x12 else value
                attrs[name] = parsed
            yield {'tag': tag, 'attributes': attrs}
        offset += size

path = Path(sys.argv[1])
with zipfile.ZipFile(path) as z:
    elements = list(axml_elements(z.read('AndroidManifest.xml')))
    result = {'file': path.name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'sizeBytes': path.stat().st_size, 'zipEntries': len(z.namelist()), 'abis': sorted({n.split('/')[1] for n in z.namelist() if n.startswith('lib/')}), 'manifest': [e for e in elements if e['tag'] in ('manifest', 'uses-sdk')], 'exportedComponents': [e for e in elements if e['tag'] in ('service', 'activity', 'receiver', 'provider') and e['attributes'].get('exported')], 'executed': False, 'limitation': 'Inventario estático; no prueba de instalación, compatibilidad del reproductor ni auditoría de componentes nativos.'}
print(json.dumps(result, ensure_ascii=False, indent=2))
