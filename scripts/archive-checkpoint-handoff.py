#!/usr/bin/env python3
"""Archive the exact handoff from an independently verified main tree.

This is a checkpoint-only segment, not a full public-file verification.
Caller must supply a verified main revision and a release QA note explicitly
recording incomplete public-byte verification. Existing segments are immutable.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

INDEX = Path('audits/checkpoint-segments.json')
SCOPE = 'exact-main-tree-and-ci-pages-ui; public-byte-comparison-unavailable'
SELECTED_SCOPE = 'exact-main-tree-and-ci-pages; selected-public-bytes-verified; browser-ui-unavailable'
SELECTED_UI_SCOPE = 'exact-main-tree-and-ci-pages-ui; selected-public-bytes-verified'


def digest(content):
    return hashlib.sha256(content).hexdigest()


def git(*args):
    return subprocess.check_output(['git', *args])


def record(revision, path):
    raw = path.read_bytes()
    meta = json.loads(raw)
    file = Path(f'CHECKPOINT_HANDOFF_through-{revision}.md')
    if (meta['revision'] != revision or meta['file'] != str(file)
        or meta['verificationScope'] not in (SCOPE, SELECTED_SCOPE, SELECTED_UI_SCOPE)
        or not all(re.fullmatch('[0-9a-f]{40}', meta[k]) for k in ('sourceCommit','sourceTree'))):
        raise ValueError('invalid checkpoint metadata')
    if meta['verificationScope'] in (SELECTED_SCOPE, SELECTED_UI_SCOPE):
        evidence = Path(f'audits/public-release-{revision}-bytes.json')
        if meta.get('publicEvidence') != str(evidence) or digest(evidence.read_bytes()) != meta.get('publicEvidenceSha256'):
            raise ValueError('selected public-byte evidence differs')
    content = file.read_bytes()
    if len(content) != meta['bytes'] or digest(content) != meta['sha256']:
        raise ValueError('checkpoint handoff bytes differ')
    return dict(revision=revision, sourceCommit=meta['sourceCommit'],
                sourceTree=meta['sourceTree'], manifest=str(path), manifestSha256=digest(raw))


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source_revision',type=int)
    parser.add_argument('source_commit')
    parser.add_argument('source_tree')
    parser.add_argument('--selected-public-evidence', action='store_true')
    parser.add_argument('--browser-ui-verified', action='store_true')
    args=parser.parse_args()
    if args.browser_ui_verified and not args.selected_public_evidence:parser.error('use --browser-ui-verified only with selected-public evidence')
    rev,commit,tree=args.source_revision,args.source_commit,args.source_tree
    if rev<=0 or not all(re.fullmatch('[0-9a-f]{40}', value) for value in (commit,tree)):
        parser.error('expected positive revision and exact Git SHA values')
    qa=Path(f'audits/release-{rev}.md').read_text()
    if commit not in qa or tree not in qa or 'Full published byte comparison unavailable' not in qa:
        parser.error('release QA must record exact identities and unavailable public byte comparison')
    evidence_meta={}
    scope=SCOPE
    if args.selected_public_evidence:
        ui_scope='Actual public Chrome' if args.browser_ui_verified else 'Browser UI unavailable'
        if ui_scope not in qa or 'selected paths exact byte equality' not in qa:
            parser.error('QA must state actual selected bytes and observed browser scope')
        evidence=Path(f'audits/public-release-{rev}-bytes.json')
        raw=evidence.read_bytes(); report=json.loads(raw)
        rows=report.get('results',[])
        if report.get('sourceCommit')!=commit or report.get('sourceTree')!=tree or report.get('revision')!=rev or not rows or len({r['path'] for r in rows})!=len(rows):
            parser.error('invalid selected public-byte evidence identities')
        for row in rows:
            if not row.get('ok') or row.get('expected')!=row.get('actual') or digest(git('show',commit+':'+row['path']))!=row['expected']:
                parser.error('public-byte evidence does not match exact source tree')
        if not any(row['path']=='sw.js' for row in rows):parser.error('selected public-byte evidence omits service worker')
        scope=SELECTED_UI_SCOPE if args.browser_ui_verified else SELECTED_SCOPE
        evidence_meta=dict(publicEvidence=str(evidence),publicEvidenceSha256=digest(raw))
    if git('rev-parse',commit+'^{tree}').decode().strip()!=tree:
        parser.error('source tree differs')
    literal=git('show',commit+':js/app.js').decode()
    if not re.search(r'^const APP_REVISION = '+str(rev)+r';$',literal,re.M):
        parser.error('source app revision differs')
    content=git('show',commit+':NEXT_SESSION.md')
    if not re.search(r'\bCandidate '+str(rev)+r'\b',content.decode()):
        parser.error('source has no explicit current checkpoint')
    file=Path(f'CHECKPOINT_HANDOFF_through-{rev}.md')
    manifest=Path(f'audits/checkpoint-handoff-through-{rev}.json')
    if file.exists() or manifest.exists():
        parser.error('refusing to overwrite an existing segment')
    records=[]
    try:
        for p in Path('audits').glob('checkpoint-handoff-through-*.json'):
            r=int(p.stem.split('-')[-1]);records.append(record(r,p))
        records.sort(key=lambda r:r['revision'])
        existing={'version':1,'segments':records}
        if INDEX.exists() and json.loads(INDEX.read_bytes())!=existing:
            raise ValueError('segment index differs from immutable manifests')
        if len({r['revision'] for r in records})!=len(records) or any(r['sourceCommit']==commit for r in records):
            raise ValueError('duplicate source')
    except (OSError,ValueError,KeyError,TypeError) as exc:
        parser.error(str(exc)+'; no files changed')
    meta=dict(revision=rev,sourceCommit=commit,sourceTree=tree,file=str(file),bytes=len(content),
              sha256=digest(content),verificationScope=scope,**evidence_meta)
    raw=(json.dumps(meta,indent=2)+'\n').encode()
    file.write_bytes(content)
    manifest.write_bytes(raw)
    row=record(rev,manifest)
    updated={'version':1,'segments':sorted([*records,row],key=lambda r:r['revision'])}
    INDEX.write_text(json.dumps(updated,indent=2)+'\n')
    print(f'Archived exact source handoff {len(content)} bytes; {scope}.')


if __name__=='__main__':
    main()
