import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
const key='voodoo:study-session:v1';
const added=new Set(['del-maguey-chichicapa','del-maguey-vida','casamigos-reposado','casamigos-anejo','fernet-branca']);
const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
const legacy={...payload,entries:payload.entries.filter(x=>!added.has(x.id))};
const oldFetch=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(legacy):readFileSync(new URL(path,root),'utf8'));
const start='[data-action="study-start"]', reveal='[data-action="study-reveal"]', pause='[data-action="study-exit"]';
async function oldCheckpoint(url,{stripMeta=false}={}){
 const ui=await mount(url,{fetch:oldFetch});
 try{
  ui.click(start);ui.click(reveal);const card=ui.$('#studyQuestion').textContent,answer=ui.$('#studyAnswer').textContent;
  ui.click(pause);
  const saved=JSON.parse(ui.win.sessionStorage.getItem(key));
  if(stripMeta){delete saved.rounds.reference.referenceContext;delete saved.rounds.reference.referenceCatalogIds;}
  return {saved,card,answer};
 }finally{ui.close();}
}
test('a legacy all-reference round resumes the same revealed card after five additive sources and queues each new card once',async()=>{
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
  assert.equal(migrated.referenceCatalogIds.length,48);
  ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,old.card);assert.equal(ui.$('#studyAnswer').textContent,old.answer);
 }finally{ui.close();}
});
test('new checkpoint metadata permits an additive upgrade only in the same filtered stage and never on a different query',async()=>{
 const url='?family=Spirit&tasting=1&tastingStage=Additional+finish';
 const old=await oldCheckpoint(url);
 assert.equal(old.saved.rounds.reference.referenceCatalogIds.length,43);
 assert.ok(old.saved.rounds.reference.referenceContext);
 assert.doesNotMatch(old.saved.rounds.reference.referenceContext,/Spirit|finish|http/);
 const different=await mount(url+'&q=melon',{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{assert.doesNotMatch(different.$(start).textContent,/Resume additional references/);}
 finally{different.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const migrated=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  const appended=migrated.remaining.slice(old.saved.rounds.reference.remaining.length);
  assert.deepEqual(new Set(appended),added);
  ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,old.answer);
 }finally{ui.close();}
});
test('an unchanged route cannot migrate a checkpoint whose old evidence signature is no longer identical',async()=>{
 const url='?family=Spirit&tasting=1&tastingStage=Additional+finish';
 const old=await oldCheckpoint(url);
 const snapshot=old.saved.rounds.reference;
 snapshot.key=snapshot.key.replace(/^reference:[^:]+:/,'reference:00000000:');
 const serialized=JSON.stringify(old.saved);
 const ui=await mount(url,{sessionStorage:{[key]:serialized}});
 try{
  assert.doesNotMatch(ui.$(start).textContent,/Resume additional references/);
  assert.equal(ui.win.sessionStorage.getItem(key),serialized,'do not rewrite incompatible checkpoint');
 }finally{ui.close();}
});
