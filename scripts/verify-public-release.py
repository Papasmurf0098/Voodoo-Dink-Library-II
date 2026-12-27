#!/usr/bin/env python3
"""Compare exact checked-out runtime/assets, audits, root docs and browser fixture with the public Pages release.
Usage: python scripts/verify-public-release.py REPO_PATH REVISION
No private data is accessed. A successful comparison covers only the selected paths, not all repository files or device behavior.
"""
from pathlib import Path
import hashlib,sys,subprocess,urllib.request,urllib.parse,concurrent.futures
if len(sys.argv)!=3 or not sys.argv[2].isdigit():raise SystemExit(__doc__)
repo=Path(sys.argv[1]).resolve();revision=sys.argv[2]
base='https://papasmurf0098.github.io/Voodoo-Dink-Library-II/'
tracked=subprocess.check_output(['git','-C',str(repo),'ls-files'],text=True).splitlines()
paths=[p for p in tracked if p.startswith(('assets/','js/','data/','audits/','tests/browser/')) or '/' not in p and p.endswith(('.md','.html','.css','.webmanifest','.json','.js'))]
assert paths, 'no relevant tracked paths'
assert 'const APP_REVISION = '+revision+';' in (repo/'js/app.js').read_text(), 'checked-out page revision differs'
def check(p):
 expected=(repo/p).read_bytes()
 try:
  req=urllib.request.Request(base+urllib.parse.quote(p,safe='/')+'?revision='+revision,headers={'User-Agent':'Voodoo release verification','Accept-Encoding':'identity'})
  with urllib.request.urlopen(req,timeout=30) as res: actual=res.read()
  if actual==expected:return p,True,''
  return p,False,f'{len(actual)} bytes != {len(expected)} or sha mismatch {hashlib.sha256(actual).hexdigest()[:12]}'
 except Exception as ex:return p,False,str(ex)
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex: results=list(ex.map(check,paths))
for p,ok,err in results:
 if not ok:print('MISMATCH',p,err)
print(f'{sum(ok for _,ok,_ in results)}/{len(results)} exact published paths')
sys.exit(0 if all(ok for _,ok,_ in results) else 1)
