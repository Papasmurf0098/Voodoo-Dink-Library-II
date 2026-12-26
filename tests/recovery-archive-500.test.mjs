import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
// Recorded independently from git show on exact tested revision499 tree,
// before any archive or active summary was created.
const fixed=[
 ['README.md',9467,'9ed82d2d4c712534ff2aa3c0337aabfa8b10c9ed6a22d01270b6bb7e8cf54b41'],
 ['NEXT_SESSION.md',25915,'fd94a5cfc2072120ad69722e62d4ea5789405ca10cf4b3e91aa1c2c094b53ec1'],
 ['BACKLOG.md',3681,'4494ce51b7bda38c8c52a5749b6e64dab2ad46b36865c4b3da07cbf3fe6d4ffa'],
 ['METRICS.md',21208,'867c1721af202b4e81a7d354b67246dd84996c0a5195a7cbaaedee0b834dbf12'],
 ['RELEASE_NOTES.md',47049,'5267442389e37f84b5b0697001873d90e70924aeeab98831a41d1179cd89f68e'],
];
const archive=name=>name.replace(/\.md$/,'_HISTORY_through-499.md');
test('499 recovery archive preserves each exact prior documentation byte, independent of later active edits',()=>{
 const manifestPath=new URL('audits/docs-archive-through-499.json',root);assert.ok(existsSync(manifestPath),'archive manifest must exist');
 const manifest=JSON.parse(readFileSync(manifestPath,'utf8'));
 assert.equal(manifest.sourceCommit,'a11c6fe7a484ed18e302d73402800b378f5ca817');
 assert.equal(manifest.sourceTree,'3575a674084077ef87ba0f00f0790a0d6e8f7a1a');
 assert.deepEqual(manifest.files,fixed.map(([name,bytes,sha256])=>({name,archive:archive(name),bytes,sha256})));
 for(const [name,bytes,sha256] of fixed){
  const data=readFileSync(new URL(archive(name),root));assert.equal(data.length,bytes,name);assert.equal(createHash('sha256').update(data).digest('hex'),sha256,name);
 }
 assert.equal(manifest.archivedBytes,107320);
});
test('active recovery documents link their exact snapshot while user-facing release history remains discoverable',()=>{
 const readme=readFileSync(new URL('README.md',root),'utf8');
 for(const [name] of fixed){
  const current=readFileSync(new URL(name,root),'utf8'),path=archive(name);
  assert.ok(current.includes(']('+path+')'),name);assert.ok(readme.includes(']('+path+')'),path);
 }
 assert.ok(readme.includes('](RELEASE_NOTES.md)'));assert.ok(readme.includes('](NEXT_SESSION.md)'));
});
