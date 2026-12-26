import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
// Independently recorded with git show on actual verified 635 main.
const fixed=[
 ['README.md',8657,'08f456583c165e493c105b37beb8be64c1dad713d663f59dacb71282ea66b4ae'],
 ['NEXT_SESSION.md',42491,'24bad281088c55696e630ce4e80d92d3cbe1731c7c79bab5f2de6de83eb8e79b'],
 ['BACKLOG.md',3800,'46bd3e942baa82090096398f59614ca0552503d5741362ee701bbca2f8947748'],
 ['METRICS.md',36614,'28221363e80cd48d5d30d14a023eea3eed5d166f819f0258a590be233cae27c8'],
 ['RELEASE_NOTES.md',34355,'3483e063af448807b77a122694a252a6c5fd27a70ff7fceab56051b3294b0ac2'],
];
const archive=name=>name.replace(/\.md$/,'_HISTORY_through-635.md');
test('635 archives independently verified main documentation byte-for-byte',()=>{
 const manifest=JSON.parse(readFileSync(new URL('audits/docs-archive-through-635.json',root),'utf8'));
 assert.equal(manifest.sourceCommit,'3cc6bb31b188c288e5eae7b7859303a944d9e67e');
 assert.equal(manifest.sourceTree,'778ef7b37429af25572ad2c309e047451b13f2e7');
 assert.deepEqual(manifest.files,fixed.map(([name,bytes,sha256])=>({name,archive:archive(name),bytes,sha256})));
 assert.equal(manifest.archivedBytes,fixed.reduce((sum,row)=>sum+row[1],0));
 for(const [name,bytes,sha] of fixed){const data=readFileSync(new URL(archive(name),root));assert.equal(data.length,bytes,name);assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);}
});
test('active documents preserve discoverability of both 635 and 499 exact snapshots',()=>{
 const readme=readFileSync(new URL('README.md',root),'utf8');
 for(const [name] of fixed){const current=readFileSync(new URL(name,root),'utf8');assert.ok(current.includes(']('+archive(name)+')'),name);assert.ok(readme.includes(']('+archive(name)+')'),name);assert.ok(current.includes(']('+name.replace(/\.md$/,'_HISTORY_through-499.md')+')'),name);}
});
