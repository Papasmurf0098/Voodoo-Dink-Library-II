import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
const key='voodoo:study-session:v1';
const added179=new Set(['del-maguey-chichicapa','del-maguey-vida','casamigos-reposado','casamigos-anejo','fernet-branca']);
const added191=new Set(['few-straight-bourbon','patron-silver','grey-goose-vodka','svedka-vodka','ketel-one-vodka']);
const added194=new Set(['don-julio-1942','del-maguey-tobala','plymouth-gin','hendricks-gin','the-botanist-islay-dry-gin']);
const added199=new Set(['kim-crawford','meiomi','perrier-jouet','veuve-clicquot-yellow-label','darioush']);
const added=new Set([...added179,...added191,...added194,...added199]);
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
test('a legacy all-reference round resumes the same revealed card after four additive source waves and queues each new card once',async()=>{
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
  assert.equal(migrated.referenceCatalogIds.length,63);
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
  assert.deepEqual(new Set(appended),new Set([...added179,'patron-silver','ketel-one-vodka','don-julio-1942','del-maguey-tobala']));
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

test('a modern 48-reference checkpoint resumes through fifteen new panel, whiskey and wine notes without replaying old cards',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload48={...payload,entries:payload.entries.filter(x=>!added191.has(x.id)&&!added194.has(x.id)&&!added199.has(x.id))};
 const fetch48=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload48):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch48});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));
  assert.equal(saved.rounds.reference.referenceCatalogIds.length,48);assert.equal(saved.rounds.reference.remaining.length,38);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);assert.deepEqual(n.remaining.slice(0,38),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(38)),new Set([...added191,...added194,...added199]));
  assert.equal(n.referenceCatalogIds.length,63);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('a modern 53-reference checkpoint preserves all old cards and appends only ten exact panel and wine samples',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload53={...payload,entries:payload.entries.filter(x=>!added194.has(x.id)&&!added199.has(x.id))};
 const fetch53=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload53):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch53});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));
  assert.equal(saved.rounds.reference.referenceCatalogIds.length,53);assert.equal(saved.rounds.reference.remaining.length,43);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,43),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(43)),new Set([...added194,...added199]));
  assert.equal(n.referenceCatalogIds.length,63);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('the 58-reference checkpoint migrates the five wine notes once, retaining revealed answer and prior queue',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload58={...payload,entries:payload.entries.filter(x=>!added199.has(x.id))};
 const fetch58=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload58):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch58});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));
  assert.equal(saved.rounds.reference.referenceCatalogIds.length,58);assert.equal(saved.rounds.reference.remaining.length,48);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,48),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(48)),added199);
  assert.equal(n.referenceCatalogIds.length,63);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});
