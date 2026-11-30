#!/usr/bin/env python3
"""Pack the complete auditable source, retained evidence and rollback installers.
Excludes generated Python bytecode, VCS metadata and installed tool dependencies.
"""
import argparse, datetime, hashlib, os, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent

def files():
    return sorted(p for p in ROOT.rglob('*') if p.is_file() and not any(x in {'__pycache__','.git','node_modules'} for x in p.relative_to(ROOT).parts) and p.suffix!='.pyc')

def main():
    import json
    ap=argparse.ArgumentParser();ap.add_argument('output',type=Path);a=ap.parse_args();out=a.output.resolve()
    if out==ROOT or ROOT in out.parents: raise ValueError('Output must be outside the source tree')
    out.mkdir(parents=True,exist_ok=True)
    rows=[p for p in files() if p.name!='SOURCE-CONTENTS-SHA256.txt']
    (ROOT/'SOURCE-CONTENTS-SHA256.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(ROOT).as_posix()+'\n' for p in rows))
    version=json.loads((ROOT/'package.json').read_text())['version'];dest=out/('retrokino-hydra-'+version+'-source.zip')
    when=datetime.datetime.fromtimestamp(int(os.environ.get('SOURCE_DATE_EPOCH','1795996800')),datetime.timezone.utc)
    with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for p in files():
            meta=zipfile.ZipInfo('retrokino-hydra-'+version+'/'+p.relative_to(ROOT).as_posix(),when.timetuple()[:6]);meta.compress_type=zipfile.ZIP_DEFLATED;meta.external_attr=0o100644<<16;z.writestr(meta,p.read_bytes(),compresslevel=9)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None
        for line in (ROOT/'SOURCE-CONTENTS-SHA256.txt').read_text().splitlines():
            digest,name=line.split('  ',1);assert hashlib.sha256(z.read('retrokino-hydra-'+version+'/'+name)).hexdigest()==digest,name
    print(dest.name,dest.stat().st_size,hashlib.sha256(dest.read_bytes()).hexdigest())
if __name__=='__main__':main()
