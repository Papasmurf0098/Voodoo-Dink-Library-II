import {EXPECTED_REFERENCE_TOTAL,ADDITIVE_REFERENCE_WAVES,referenceIdsAfterCount,expectedReferenceIds} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
const key='voodoo:study-session:v1';
const added=new Set(referenceIdsAfterCount(43));
const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
// Historical stand-ins remove profiles whose additional reviews did not yet
// exist. A redirect cannot outlive its removed canonical profile in this
// synthetic catalog; preserve the real current catalog and its alias.
function historicalPayload(excluded){
 return {...payload,entries:payload.entries.filter(x=>!excluded.has(x.id)&&!excluded.has(x.duplicateOf))};
}
const legacy=historicalPayload(added);
test('historical catalog fixtures retain valid redirects without changing the current Milam rye alias',()=>{
 const id='most-likely-milam-greene-straight-rye-finished-in-port-casks';
 assert.equal(payload.entries.find(e=>e.id===id).duplicateOf,'milam-greene-straight-rye-whiskey');
 assert.equal(legacy.entries.some(e=>e.id===id),false);
 for(const [count] of ADDITIVE_REFERENCE_WAVES){
  const previous=historicalPayload(new Set(referenceIdsAfterCount(count)));
  const canonical=new Set(previous.entries.filter(e=>!e.duplicateOf).map(e=>e.id));
  for(const entry of previous.entries.filter(e=>e.duplicateOf))assert.ok(canonical.has(entry.duplicateOf),entry.id);
 }
});
const oldFetch=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(legacy):readFileSync(new URL(path,root),'utf8'));
const start='[data-action="study-start"]', reveal='[data-action="study-reveal"]', pause='[data-action="study-exit"]';
async function oldCheckpoint(url,{stripMeta=false}={}){
 const ui=await mount(url,{fetch:oldFetch});
 try{
  ui.click(start);ui.click(reveal);const card=ui.$('#studyQuestion').textContent,answer=ui.$('#studyAnswer').textContent;
  ui.click(pause);
  const saved=JSON.parse(ui.win.sessionStorage.getItem(key));
  if(stripMeta){delete saved.rounds.reference.referenceStage;delete saved.rounds.reference.referenceContext;delete saved.rounds.reference.referenceCatalogIds;}
  return {saved,card,answer};
 }finally{ui.close();}
}
test('a legacy all-reference round resumes the same revealed card after additive source waves and queues each new card once',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const old=await oldCheckpoint(url,{stripMeta:true}), before=old.saved.rounds.reference;
 assert.equal(before.cards.length,10);assert.equal(before.remaining.length,33);
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const migrated=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(migrated.cards,before.cards);assert.deepEqual(migrated.remaining.slice(0,33),before.remaining);
  assert.deepEqual(new Set(migrated.remaining.slice(33)),added);
  assert.equal(migrated.index,before.index);assert.equal(migrated.revealed,true);
  assert.equal(migrated.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);
  ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,old.card);assert.equal(ui.$('#studyAnswer').textContent,old.answer);
 }finally{ui.close();}
});
test('new checkpoint metadata permits an additive upgrade only in the same filtered stage and never on a different query',async()=>{
 const url='?family=Spirit&tasting=1&tastingStage=Additional+finish';
 const old=await oldCheckpoint(url);
 assert.equal(old.saved.rounds['reference:Finish'].referenceCatalogIds.length,43);
 assert.ok(old.saved.rounds['reference:Finish'].referenceContext);
 assert.doesNotMatch(old.saved.rounds['reference:Finish'].referenceContext,/Spirit|finish|http/);
 const different=await mount(url+'&q=melon',{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{assert.doesNotMatch(different.$(start).textContent,/Resume additional finish/);}
 finally{different.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional finish/);
  const migrated=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds['reference:Finish'];
  const appended=migrated.remaining.slice(old.saved.rounds['reference:Finish'].remaining.length);
  const expectedFinish=new Set(expectedReferenceIds('Additional finish','Spirit'));
  assert.deepEqual(new Set(appended),new Set([...added].filter(id=>expectedFinish.has(id))));
  ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,old.answer);
 }finally{ui.close();}
});
test('an unchanged route cannot migrate a checkpoint whose old evidence signature is no longer identical',async()=>{
 const url='?family=Spirit&tasting=1&tastingStage=Additional+finish';
 const old=await oldCheckpoint(url);
 const snapshot=old.saved.rounds['reference:Finish'];
 snapshot.key=snapshot.key.replace(/^reference:[^:]+:/,'reference:00000000:');
 const serialized=JSON.stringify(old.saved);
 const ui=await mount(url,{sessionStorage:{[key]:serialized}});
 try{
  assert.doesNotMatch(ui.$(start).textContent,/Resume additional finish/);
  assert.equal(ui.win.sessionStorage.getItem(key),serialized,'do not rewrite incompatible checkpoint');
 }finally{ui.close();}
});

test('a legacy checkpoint with an invalid historical evidence fingerprint is not silently migrated',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const old=await oldCheckpoint(url,{stripMeta:true});
 old.saved.rounds.reference.key=old.saved.rounds.reference.key.replace(/^reference:[^:]+:/,'reference:00000000:');
 const serialized=JSON.stringify(old.saved);
 const ui=await mount(url,{sessionStorage:{[key]:serialized}});
 try{
  assert.doesNotMatch(ui.$(start).textContent,/Resume additional references/);
  assert.equal(ui.win.sessionStorage.getItem(key),serialized);
 }finally{ui.close();}
});

// Every modern cohort retains its distinct test result and exact prior size.
for(const [count] of ADDITIVE_REFERENCE_WAVES.slice(1)){
 test(count+'-reference checkpoint appends exact later reviews without replay or answer changes',async()=>{
  const url='?tasting=1&tastingStage=Additional+references';
  const later=new Set(referenceIdsAfterCount(count));
  const prior=historicalPayload(later);
  const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(prior):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
  const pending=count-10;
  try{
   old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
   saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,count);assert.equal(saved.rounds.reference.remaining.length,pending);
  }finally{old.close();}
  const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
  try{
   assert.match(ui.$(start).textContent,/Resume additional references/);
   const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
   assert.deepEqual(n.cards,saved.rounds.reference.cards);
   assert.deepEqual(n.remaining.slice(0,pending),saved.rounds.reference.remaining);
   assert.deepEqual(new Set(n.remaining.slice(pending)),later);
   assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);
   assert.deepEqual([...n.referenceCatalogIds].sort(),expectedReferenceIds());
   assert.deepEqual([...n.cards,...n.remaining].sort(),expectedReferenceIds());
   ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
  }finally{ui.close();}
 });
}
