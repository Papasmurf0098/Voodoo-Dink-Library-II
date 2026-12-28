import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url);
async function load(){return import('../scripts/verified-candidate-history.mjs').catch(()=>null)}
test('a removed active duplicate is recoverable only through its linked indexed exact archive',async()=>{
 const mod=await load();assert.ok(mod,'verified candidate history helper is required');
 const active='Candidate 1529\n[1513](NEXT_SESSION_HISTORY_through-1513.md)\n[Index](audits/docs-archive-index.json)';
 assert.equal(mod.retainedCandidate(active,1513,root),true);
 assert.equal(mod.retainedCandidate(active,1529,root),true);
 assert.equal(mod.retainedCandidate(active,152,root),false);
 assert.equal(mod.retainedCandidate(active.replace('[1513](NEXT_SESSION_HISTORY_through-1513.md)',''),1513,root),false);
});
test('a linked index is insufficient when the archived handoff or manifest bytes are changed',async()=>{
 const mod=await load();assert.ok(mod,'verified candidate history helper is required');
 const dir=mkdtempSync(join(tmpdir(),'voodoo-candidate-'));
 try{
  mkdirSync(join(dir,'audits'));
  const archive='NEXT_SESSION_HISTORY_through-1513.md',manifest='audits/docs-archive-through-1513.json',index='audits/docs-archive-index.json';
  for(const path of [archive,manifest,index])writeFileSync(join(dir,path),readFileSync(new URL(path,root)));
  const active='[1513]('+archive+')\n[Index]('+index+')',fixture=pathToFileURL(dir+'/');
  assert.equal(mod.retainedCandidate(active,1513,fixture),true);
  const raw=readFileSync(join(dir,archive));writeFileSync(join(dir,archive),Buffer.concat([raw,Buffer.from(' ')]));
  assert.equal(mod.retainedCandidate(active,1513,fixture),false);
  writeFileSync(join(dir,archive),raw);
  const m=readFileSync(join(dir,manifest));writeFileSync(join(dir,manifest),Buffer.concat([m,Buffer.from(' ')]));
  assert.equal(mod.retainedCandidate(active,1513,fixture),false);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('active recovery retains each prior candidate through exact linked archives and drops duplicate text',async()=>{
 const mod=await load();assert.ok(mod,'verified candidate history helper is required');
 const before=readFileSync(new URL('NEXT_SESSION_HISTORY_through-1519.md',root),'utf8'),active=readFileSync(new URL('NEXT_SESSION.md',root),'utf8');
 const ids=[...new Set([...before.matchAll(/\bCandidate (\d+)\b/g)].map(m=>+m[1]))];
 assert.ok(ids.length>500,ids.length);
 for(const id of ids)assert.ok(mod.retainedCandidate(active,id,root),'missing '+id);
 for(let id=1520;id<=1530;id++)assert.ok(mod.retainedCandidate(active,id,root),'missing recent '+id);
 const names=['README.md','NEXT_SESSION.md','BACKLOG.md','METRICS.md','RELEASE_NOTES.md'];
 assert.ok(names.reduce((n,name)=>n+readFileSync(new URL(name,root)).length,0)<43000);
});
