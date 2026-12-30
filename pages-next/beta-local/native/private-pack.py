#!/usr/bin/env python3
"""Seal a CI-built unsigned owner shell with a private, same-commit web bundle.
Run only on the private computer; zipalign and apksigner follow separately.
No executable bytecode from the APK is changed.
"""
import sys,json,zipfile,hashlib,pathlib,re
src,bundle,out=map(pathlib.Path,sys.argv[1:4])
def hash_bytes(x):return hashlib.sha256(x).hexdigest()
def validate(data, read, actual, audience):
    assert data['schema']==1 and data['channel']=='beta' and data['target']=='native-bundle'
    assert data['audience']==audience and data['saveSchema']==1 and re.fullmatch('[0-9a-f]{40}',data['commit'])
    files=data['files']; names=[f['path'] for f in files]
    assert len(names)==len(set(names)) and set(names)==set(actual)
    for f in files:
        assert all(x not in ('','.','..') for x in f['path'].split('/'))
        b=read(f['path']);assert len(b)==f['bytes'] and hash_bytes(b)==f['sha256'],f['path']
    assert hash_bytes(json.dumps(files,separators=(',',':'),ensure_ascii=False).encode())==data['build']
with zipfile.ZipFile(src) as z:
    names=z.namelist();assert len(names)==len(set(names))
    assert not any(re.match(r'META-INF/[^/]+\.(RSA|DSA|EC|SF)$',n,re.I) for n in names),'Do not repackage signed app.'
    prefix='assets/public/'
    old=json.loads(z.read(prefix+'release.json'));new=json.loads((bundle/'release.json').read_text())
    actual=[n[len(prefix):] for n in names if n.startswith(prefix) and not n.endswith('/') and n!=prefix+'release.json']
    validate(old,lambda p:z.read(prefix+p),actual,'ci-fixture')
    private=[str(p.relative_to(bundle)) for p in bundle.rglob('*') if p.is_file() and p.name!='release.json']
    assert not any(p.is_symlink() for p in bundle.rglob('*'))
    validate(new,lambda p:(bundle/p).read_bytes(),private,'owner-private')
    assert (old['commit'],old['version'])==(new['commit'],new['version']),'Source/version mismatch'
    config=json.loads(z.read('assets/capacitor.config.json'))
    assert config['appId']=='com.hoot.developerbeta' and config['server']['hostname']=='localhost' and not config['server'].get('url') and not config['server'].get('allowNavigation')
    with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED) as w:
        for info in z.infolist():
            if not info.filename.startswith(prefix):w.writestr(info,z.read(info))
        for p in sorted(bundle.rglob('*')):
            if p.is_file():w.write(p,prefix+str(p.relative_to(bundle)),compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(src) as orig,zipfile.ZipFile(out) as new:
    assert new.testzip() is None
    for info in orig.infolist():
        if not info.filename.startswith(prefix):assert orig.read(info)==new.read(info.filename),'Unexpected compiled resource change'
print('Owner shell contains verified same-commit private web bundle; unsigned until zipalign/apksigner.')
