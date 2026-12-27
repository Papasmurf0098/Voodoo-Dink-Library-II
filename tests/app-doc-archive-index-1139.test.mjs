import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),audit=new URL('audits/',root),indexPath='audits/docs-archive-index.json',sha=b=>createHash('sha256').update(b).digest('hex');
const names=['README.md','NEXT_SESSION.md','BACKLOG.md','METRICS.md','RELEASE_NOTES.md'];
test('complete verified archive index resolves every immutable manifest and all five exact document digests',()=>{
 const manifestNames=readdirSync(audit).filter(n=>/^docs-archive-through-\d+\.json$/.test(n)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 const expected=manifestNames.map(file=>{
  const revision=Number(file.match(/\d+/)[0]),raw=readFileSync(new URL(file,audit)),m=JSON.parse(raw);assert.match(m.sourceCommit,/^[0-9a-f]{40}$/);assert.match(m.sourceTree,/^[0-9a-f]{40}$/);
  assert.deepEqual(m.files.map(f=>f.name),names,file);assert.equal(m.archivedBytes,m.files.reduce((n,x)=>n+x.bytes,0),file);
  for(const f of m.files){assert.equal(f.archive,f.name.replace('.md','_HISTORY_through-'+revision+'.md'));const bytes=readFileSync(new URL(f.archive,root));assert.equal(bytes.length,f.bytes,f.name);assert.equal(sha(bytes),f.sha256,f.archive);}
  return {revision,sourceCommit:m.sourceCommit,sourceTree:m.sourceTree,manifest:'audits/'+file,manifestSha256:sha(raw),archivedBytes:m.archivedBytes};
 });
 assert.ok(expected.length>=42);assert.equal(new Set(expected.map(r=>r.sourceCommit)).size,expected.length);const index=JSON.parse(readFileSync(new URL(indexPath,root),'utf8'));assert.deepEqual(index,{version:1,archives:expected});assert.equal(index.archives.find(r=>r.revision===1133)?.sourceCommit,"5ef2befbc6e8d1d2a10dda295c4ff9286f081354");
 for(const doc of ['README.md','NEXT_SESSION.md'])assert.ok(readFileSync(new URL(doc,root),'utf8').includes(']('+indexPath+')'),doc);
});
