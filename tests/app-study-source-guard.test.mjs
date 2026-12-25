import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COCKTAIL_BUILD_SHEETS} from '../js/build-sheets.js';
import {mount,root} from './app-fixture.mjs';
const key='voodoo:study-session:v1';
const build='[data-action="study-start-build"]',pair='[data-action="study-start-pairing"]';
const reveal='[data-action="study-reveal"]',exit='[data-action="study-exit"]';
const snapshot=ui=>JSON.parse(ui.win.sessionStorage.getItem(key));
const saved=ui=>({[key]:JSON.stringify(snapshot(ui))});
const checkHash=(round)=>assert.match(round.sourceFingerprint,/^[0-9a-f]{1,8}$/);
const json=()=>JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
test('new build checkpoints store only a compact source fingerprint and unchanged or legacy answers resume',async()=>{
 let ui=await mount('?q=Fortunate+Son&family=Cocktail'),snap,answer;
 try{
  ui.click(build);ui.click(reveal);answer=ui.$('#studyAnswer').textContent;
  ui.click(exit);snap=snapshot(ui);checkHash(snap.rounds.build);
  assert.doesNotMatch(JSON.stringify(snap),/Orgeat|Angostura/);
 }finally{ui.close();}
 for(const legacy of [false,true]){
  const copy=structuredClone(snap);if(legacy)delete copy.rounds.build.sourceFingerprint;
  ui=await mount('?q=Fortunate+Son&family=Cocktail',{sessionStorage:{[key]:JSON.stringify(copy)}});
  try{
   assert.match(ui.$(build).textContent,/Resume builds/);ui.click(build);
   assert.equal(ui.$('#studyAnswer').textContent,answer);checkHash(snapshot(ui).rounds.build);
  }finally{ui.close();}
 }
});
test('an exact original recipe change with same drink IDs restarts only that paused round and announces why',async()=>{
 const url='?q=Fortunate+Son&family=Cocktail';
 let ui=await mount(url),store;
 try{
  ui.click(build);ui.click(reveal);ui.click(exit);checkHash(snapshot(ui).rounds.build);
  ui.click('[data-action="study-start"]');ui.click(reveal);ui.click(exit);store=saved(ui);
 }finally{ui.close();}
 const sheet=COCKTAIL_BUILD_SHEETS['fortunate-son'];const original=sheet.text.ingredients[0];
 try{
  sheet.text.ingredients[0]=original+' SYNTHETIC changed source';
  ui=await mount(url,{sessionStorage:store});try{
   assert.match(ui.$(build).textContent,/Study builds/);assert.doesNotMatch(ui.$(build).textContent,/Resume/);
   assert.equal(ui.$('#studyRecoveryNotice').hidden,false);assert.match(ui.$('#studyRecoveryNotice').textContent,/build.*source.*changed/i);
   assert.equal(snapshot(ui).rounds.build,undefined);
   assert.ok(snapshot(ui).rounds.tasting,'unrelated tasting round retained');
   ui.click(build);assert.equal(ui.$('#studyAnswer'),null);ui.click(reveal);
   assert.match(ui.$('#studyAnswer').textContent,/SYNTHETIC changed source/);
  }finally{ui.close();}
 }finally{sheet.text.ingredients[0]=original;}
});
test('revised exact pairing reason cannot resume a revealed round with same eligible IDs',async()=>{
 const url='?dish=raw-oysters&family=Wine&q=Santa';
 let ui=await mount(url),store;
 try{
  ui.click(pair);ui.click(reveal);ui.click(exit);checkHash(snapshot(ui).rounds.pairing);store=saved(ui);
 }finally{ui.close();}
 const payload=json();const entry=payload.entries.find(e=>e.id==='santa-margherita');
 entry.pairings.restaurant.find(p=>p.dishId==='raw-oysters').reason='SYNTHETIC updated pairing reason';
 const fetch=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'));
 ui=await mount(url,{sessionStorage:store,fetch});try{
  assert.match(ui.$(pair).textContent,/Study pairings/);
  assert.doesNotMatch(ui.$(pair).textContent,/Resume/);assert.match(ui.$('#studyRecoveryNotice').textContent,/pairing.*source.*changed/i);
  assert.equal(ui.win.sessionStorage.getItem(key),null);
  ui.click(pair);assert.equal(ui.$('#studyAnswer'),null);ui.click(reveal);
  assert.match(ui.$('#studyAnswer').textContent,/SYNTHETIC updated pairing reason/);
 }finally{ui.close();}
});
test('source-order or unrelated catalog edits do not discard a paused exact pairing',async()=>{
 const url='?dish=raw-oysters&family=Wine&q=Santa';
 let ui=await mount(url),store,answer;
 try{
  ui.click(pair);ui.click(reveal);answer=ui.$('#studyAnswer').textContent;ui.click(exit);store=saved(ui);
 }finally{ui.close();}
 const payload=json();const entry=payload.entries.find(e=>e.id==='santa-margherita');
 const row=entry.pairings.restaurant.find(p=>p.dishId==='raw-oysters');
 entry.pairings.restaurant=entry.pairings.restaurant.map(p=>p===row?Object.fromEntries(Object.entries(p).reverse()):p);
 entry.tags=['SYNTHETIC unrelated tag'];
 const fetch=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'));
 ui=await mount(url,{sessionStorage:store,fetch});try{
  assert.match(ui.$(pair).textContent,/Resume pairings/);
  ui.click(pair);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});
test('an active revealed build cannot keep the same round after an exact source correction',async()=>{
 const ui=await mount('?q=Fortunate+Son&family=Cocktail');
 const sheet=COCKTAIL_BUILD_SHEETS['fortunate-son'];const original=sheet.text.ingredients[0];
 try{
  ui.click(build);ui.click(reveal);assert.ok(ui.$('#studyAnswer'));
  sheet.text.ingredients[0]=original+' SYNTHETIC new line';
  // Rendering from a committed same-selection query refreshes eligible sources.
  const field=ui.$('#searchInput');field.value='Fortunate Son';field.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true}));
  ui.click('[data-action="study-next"]');
  assert.equal(ui.$('#studyPanel').hidden,true);
  assert.match(ui.$('#studyRecoveryNotice').textContent,/build.*source.*changed/i);
  assert.equal(ui.win.sessionStorage.getItem(key),null);
 }finally{sheet.text.ingredients[0]=original;ui.close();}
});
test('a pending query cannot convert a now-invalid Resume control into unexpected new practice',async()=>{
 const ui=await mount('?q=Fortunate+Son&family=Cocktail');
 const sheet=COCKTAIL_BUILD_SHEETS['fortunate-son'];const orig=sheet.text.ingredients[0];
 try{
  ui.click(build);ui.click(reveal);ui.click(exit);assert.match(ui.$(build).textContent,/Resume builds/);
  sheet.text.ingredients[0]=orig+' SYNTHETIC new line';
  const input=ui.$('#searchInput');input.value='Fortunate Son';input.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true}));
  ui.click(build);
  assert.equal(ui.$('#studyPanel').hidden,true);assert.match(ui.$(build).textContent,/Study builds/);
  assert.match(ui.$('#studyRecoveryNotice').textContent,/build.*source.*changed/i);
  assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
 }finally{sheet.text.ingredients[0]=orig;ui.close();}
});
test('failed removal of mismatched source checkpoint reports storage limitation without resuming it',async()=>{
 const url='?q=Fortunate+Son&family=Cocktail';let ui=await mount(url),store;
 try{ui.click(build);ui.click(reveal);ui.click(exit);store=saved(ui);}finally{ui.close();}
 const sheet=COCKTAIL_BUILD_SHEETS['fortunate-son'],orig=sheet.text.ingredients[0];
 try{
  sheet.text.ingredients[0]=orig+' SYNTHETIC update';
  ui=await mount(url,{sessionStorage:store,configureSessionStorage(win){
   const Storage=win.sessionStorage.constructor;
   Storage.prototype.removeItem=function(){throw new Error('synthetic permission denial');};
  }});
  try{
   assert.match(ui.$('#studyRecoveryNotice').textContent,/source changed.*could not clear.*reappear/s);
   assert.match(ui.$(build).textContent,/Study builds/);assert.doesNotMatch(ui.$(build).textContent,/Resume/);
   assert.equal(ui.win.sessionStorage.getItem(key),store[key]);
  }finally{ui.close();}
 }finally{sheet.text.ingredients[0]=orig;}
});
