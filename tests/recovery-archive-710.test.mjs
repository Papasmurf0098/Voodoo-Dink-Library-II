import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
// Independently recorded with git show on actual verified 710 main.
const fixed=[
  [
    "README.md",
    10499,
    "cb498d9be7919257417be22994e3e1aa3e50b3440ee34e51a6a2083b1d4a62f0"
  ],
  [
    "NEXT_SESSION.md",
    18607,
    "47aaab45730974bc47d73714860589d85c7081452001efc50bd10d5ec36a5b89"
  ],
  [
    "BACKLOG.md",
    2508,
    "1455c1dec92784054d3eb7c7a12a64a3e120af023c70becdc56349f0373c8dfd"
  ],
  [
    "METRICS.md",
    4705,
    "e92acfd34766d35eedf51a7c433453ec26483cd5fb6273c39867e840294b4f75"
  ],
  [
    "RELEASE_NOTES.md",
    5325,
    "d3abcf382396118736a91eda79dea89e7cf8885922d22eac5e72f3d1bd9d0558"
  ]
];
const archive=name=>name.replace(/\.md$/,'_HISTORY_through-710.md');
test('710 archives independently verified main documentation byte-for-byte',()=>{
 const manifest=JSON.parse(readFileSync(new URL('audits/docs-archive-through-710.json',root),'utf8'));
 assert.equal(manifest.sourceCommit,'2227ae4c82da976b2b8289af51720745fd2c4f27');
 assert.equal(manifest.sourceTree,'bcf3db00bede0f0bf20a332b516724320c5862bb');
 assert.deepEqual(manifest.files,fixed.map(([name,bytes,sha256])=>({name,archive:archive(name),bytes,sha256})));
 assert.equal(manifest.archivedBytes,fixed.reduce((sum,row)=>sum+row[1],0));
 for(const [name,bytes,sha] of fixed){const data=readFileSync(new URL(archive(name),root));assert.equal(data.length,bytes,name);assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);}
});
test('active documents preserve discoverability of both 710 and 499 exact snapshots',()=>{
 const readme=readFileSync(new URL('README.md',root),'utf8');
 for(const [name] of fixed){const current=readFileSync(new URL(name,root),'utf8');assert.ok(current.includes(']('+archive(name)+')'),name);assert.ok(readme.includes(']('+archive(name)+')'),name);assert.ok(current.includes(']('+name.replace(/\.md$/,'_HISTORY_through-499.md')+')'),name);}
});
