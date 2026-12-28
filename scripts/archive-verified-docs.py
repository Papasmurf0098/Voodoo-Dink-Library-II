#!/usr/bin/env python3
"""Preserve five exact documentation files from an independently verified main commit.

Run from the candidate repository root after CI and Pages verification. This
creates the immutable archive, manifest, full provenance index and digest tests; the
caller still updates the active handoff, links and size budget separately.
The script does not infer publication or change any branch, and will refuse
to overwrite an existing archive.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

NAMES = ('README.md', 'NEXT_SESSION.md', 'BACKLOG.md', 'METRICS.md', 'RELEASE_NOTES.md')
INDEX = Path('audits/docs-archive-index.json')


def manifest_record(path, raw):
    match = re.fullmatch(r'docs-archive-through-(\d+)\.json', path.name)
    if not match:
        raise ValueError('invalid archive manifest path: ' + str(path))
    revision = int(match[1])
    m = json.loads(raw)
    if not all(re.fullmatch('[0-9a-f]{40}', m[key]) for key in ('sourceCommit', 'sourceTree')):
        raise ValueError('invalid archive source identity: ' + str(path))
    files = m['files']
    if tuple(f['name'] for f in files) != NAMES:
        raise ValueError('archive has missing or unexpected documents: ' + str(path))
    if m['archivedBytes'] != sum(f['bytes'] for f in files):
        raise ValueError('archive total byte mismatch: ' + str(path))
    for f in files:
        expected = f['name'].replace('.md', f'_HISTORY_through-{revision}.md')
        if f['archive'] != expected or not re.fullmatch('[0-9a-f]{64}', f['sha256']) or f['bytes'] < 0:
            raise ValueError('invalid archive file record: ' + str(path))
    return dict(revision=revision,sourceCommit=m['sourceCommit'],sourceTree=m['sourceTree'],
                manifest=str(path),manifestSha256=hashlib.sha256(raw).hexdigest(),archivedBytes=m['archivedBytes'])


def existing_archive_index():
    records = []
    for path in Path('audits').glob('docs-archive-through-*.json'):
        raw = path.read_bytes()
        record = manifest_record(path, raw)
        for f in json.loads(raw)['files']:
            content = Path(f['archive']).read_bytes()
            if len(content) != f['bytes'] or hashlib.sha256(content).hexdigest() != f['sha256']:
                raise ValueError('archive content mismatch: ' + f['archive'])
        records.append(record)
    records.sort(key=lambda row: row['revision'])
    if len({r['revision'] for r in records}) != len(records) or len({r['sourceCommit'] for r in records}) != len(records):
        raise ValueError('duplicate verified archive identity')
    expected = dict(version=1, archives=records)
    if INDEX.exists() and json.loads(INDEX.read_bytes()) != expected:
        raise ValueError('archive provenance index differs from immutable manifests')
    return expected



def git(*args):
    return subprocess.check_output(['git', *args])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source_revision', type=int)
    parser.add_argument('target_revision', type=int)
    parser.add_argument('source_commit')
    parser.add_argument('source_tree')
    args = parser.parse_args()
    source, target = args.source_revision, args.target_revision
    commit, tree = args.source_commit, args.source_tree
    if not (0 < source < target and all(re.fullmatch('[0-9a-f]{40}', x) for x in (commit, tree))):
        parser.error('revisions must increase and commit/tree must be full lowercase SHA-1 values')
    if git('rev-parse', commit + '^{tree}').decode().strip() != tree:
        parser.error('source commit tree differs from supplied verified tree')
    revision = git('show', commit + ':js/app.js').decode()
    if not re.search(r'^const APP_REVISION = ' + str(source) + r';$', revision, re.M):
        parser.error('source commit application revision does not match')
    archive = {name: Path(name.replace('.md', f'_HISTORY_through-{source}.md')) for name in NAMES}
    manifest_path = Path(f'audits/docs-archive-through-{source}.json')
    test_path = Path(f'tests/app-archive-{source}-{target}.test.mjs')
    if any(p.exists() for p in [*archive.values(), manifest_path, test_path]):
        parser.error('an archive destination already exists; no files changed')
    try:
        prior = existing_archive_index()
        if any(r['sourceCommit'] == commit or r['revision'] == source for r in prior['archives']):
            raise ValueError('verified source already indexed')
    except (OSError, ValueError, KeyError, TypeError) as exc:
        parser.error(str(exc) + '; no files changed')
    contents = {name: git('show', commit + ':' + name) for name in NAMES}
    files = [
        dict(name=name, archive=str(archive[name]), bytes=len(contents[name]),
             sha256=hashlib.sha256(contents[name]).hexdigest()) for name in NAMES
    ]
    manifest = dict(sourceCommit=commit, sourceTree=tree, archivedBytes=sum(f['bytes'] for f in files), files=files)
    manifest_bytes = (json.dumps(manifest, indent=2) + '\n').encode('utf-8')
    record = manifest_record(manifest_path, manifest_bytes)
    updated = dict(version=1, archives=sorted([*prior['archives'], record], key=lambda row: row['revision']))
    for name, path in archive.items():
        path.write_bytes(contents[name])
    manifest_path.write_bytes(manifest_bytes)
    INDEX.write_text(json.dumps(updated, indent=2) + '\n')
    test_path.write_text(
        "import {retainedCandidate} from '../scripts/verified-candidate-history.mjs';import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';\n"
        f"const root=new URL('../',import.meta.url),sourceCommit='{commit}',sourceTree='{tree}';\n"
        'const fixed=' + json.dumps(files) + ';\n'
        f"test('{source} archive is byte-identical to five verified main files',()=>{{const m=JSON.parse(readFileSync(new URL('{manifest_path}',root),'utf8'));"
        "assert.equal(m.sourceCommit,sourceCommit);assert.equal(m.sourceTree,sourceTree);assert.deepEqual(m.files,fixed);assert.equal(m.archivedBytes,fixed.reduce((n,f)=>n+f.bytes,0));"
        "for(const f of fixed){const bytes=readFileSync(new URL(f.archive,root));assert.equal(bytes.length,f.bytes,f.name);assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256,f.name);}});\n"
        "test('active memory preserves exact archive links and current candidates, below previous size budget',()=>{"
        "const readme=readFileSync(new URL('README.md',root),'utf8');let size=0;for(const f of fixed){const b=readFileSync(new URL(f.name,root));size+=b.length;"
        "assert.ok(b.toString().includes(']('+f.archive+')'));assert.ok(readme.includes(']('+f.archive+')'));}assert.ok(size<50000,size);const next=readFileSync(new URL('NEXT_SESSION.md',root),'utf8');"
        "const manifest=\""+str(manifest_path)+"\";const raw=readFileSync(new URL(manifest,root));"
        "const row=JSON.parse(readFileSync(new URL('audits/docs-archive-index.json',root),'utf8')).archives.find(r=>r.revision==="+str(source)+");"
        "assert.deepEqual(row,{revision:"+str(source)+",sourceCommit,sourceTree,manifest,manifestSha256:createHash('sha256').update(raw).digest('hex'),archivedBytes:fixed.reduce((n,f)=>n+f.bytes,0)});"
        "assert.ok(next.includes('](audits/docs-archive-index.json)'));assert.ok(readme.includes('](audits/docs-archive-index.json)'));"
        f"for(let i={source+1};i<={target};i++)assert.ok(retainedCandidate(next,i,root),'missing '+i);}});\n"
    )
    print(f"Archived {len(files)} exact files, {manifest['archivedBytes']} bytes from {commit}.")


if __name__ == '__main__':
    main()
