import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
// Independently recorded via git show on exact candidate tree; verified main
// must match the tree, and actual main commit pinned before archive creation.
const sourceCommit='b6d3ec124cc991adae1304fdae677902e1fe982b';
const fixed=[
 ["README.md",17340,"47bb20483af0ce5a59da4957e1a0b9c652c011a48a2386ea1ffdc3797dd6181b"],
 ["NEXT_SESSION.md",64481,"f22b2666714657807066c87dcd19f6f4c438cee4be69770959a0c5db353af2ac"],
 ["BACKLOG.md",5473,"85d47e7ad8c85aecd9088ce4e911075471d5bf7026e6671add896e2e36503f99"],
 ["METRICS.md",20139,"bfbbc29cce23f7e8995aab9ce1934fcbd2a3f0c30664ac659e72f90a2a23f188"],
 ["RELEASE_NOTES.md",27558,"0d817a3d52acea252154b0054a3b88042e604a4c02bdae2d0cd050ab3c1b7313"],
];
const archive=name=>name.replace(/\.md$/,'_HISTORY_through-813.md');
test('813 archive preserves each exact verified main documentation byte and records the source tree',()=>{
 const manifest=JSON.parse(readFileSync(new URL('audits/docs-archive-through-813.json',root),'utf8'));
 assert.match(sourceCommit,/^[0-9a-f]{40}$/);assert.equal(manifest.sourceCommit,sourceCommit);assert.equal(manifest.sourceTree,'8de8467ce08c248893ceb7a627895f6d82060c39');
 assert.deepEqual(manifest.files,fixed.map(([name,bytes,sha256])=>({name,archive:archive(name),bytes,sha256})));assert.equal(manifest.archivedBytes,134991);
 for(const[name,bytes,sha]of fixed){const data=readFileSync(new URL(archive(name),root));assert.equal(data.length,bytes,name);assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);}
});
test('active documents link exact newest and prior archives and begin with latest verified recovery state',()=>{
 const readme=readFileSync(new URL('README.md',root),'utf8');for(const[name]of fixed){const current=readFileSync(new URL(name,root),'utf8');for(const rev of [499,635,710,813]){const href=name.replace(/\.md$/,`_HISTORY_through-${rev}.md`);assert.ok(current.includes(`](${href})`),name+' '+rev);assert.ok(readme.includes(`](${href})`),href);}}
 const handoff=readFileSync(new URL('NEXT_SESSION.md',root),'utf8');assert.ok(handoff.indexOf('813')>=0&&handoff.indexOf('813')<500,'latest release must lead handoff');assert.ok(handoff.includes(sourceCommit));assert.ok(handoff.includes('296 independent'));assert.ok(readme.includes('](RELEASE_NOTES.md)'));assert.ok(readme.includes('](NEXT_SESSION.md)'));
});
