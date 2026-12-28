import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const id='buffalo-trace-bourbon',card=u=>u.$('[data-card-id="'+id+'"]'),cue=u=>card(u).querySelector('.card-label-check-note'),key='label-check-needed';
test('explicit label-check candidates name the actual alternate evidence rather than implying expression identity is unresolved',async()=>{
 const u=await mount('?q=Buffalo+Trace+Bourbon&family=Whiskey&strength='+key);
 try{
  const c=cue(u);assert.ok(c);assert.match(c.textContent,/Alternate market lists 40% ABV \(Sweden Systembolaget 700 mL\).*check label/i);
  assert.doesNotMatch(c.textContent,/80 proof|Check exact expression or release/);
  assert.ok(card(u).querySelector('.card-open').getAttribute('aria-describedby').split(' ').includes(c.id));
  assert.equal(card(u).querySelector('[data-label-check-id]').getAttribute('aria-pressed'),'false');
  u.click('[data-filter="strengthScope"]');assert.equal(cue(u),null);assert.equal(card(u).querySelector('[data-label-check-id]'),null);
 }finally{u.close();}
});
test('numeric search overlapping the alternate label-check scope prints one accessible qualified reason, including missing alternate proof',async()=>{
 const u=await mount('?q=90+proof&family=Whiskey&strength='+key);
 try{
  const c=cue(u);assert.ok(c);assert.match(c.textContent,/40% ABV \(Sweden Systembolaget 700 mL\).*alternate proof not stated.*check label/i);
  assert.equal(card(u).querySelector('[data-selection-strength-evidence]'),null);
  assert.equal((card(u).textContent.match(/Sweden Systembolaget/g)||[]).length,1);
  u.click('[data-filter="strengthScope"]');assert.equal(cue(u),null);assert.match(card(u).querySelector('[data-selection-strength-evidence]').textContent,/40% ABV.*Sweden Systembolaget/);
 }finally{u.close();}
});
test('different alternate evidence kinds retain exact scoped language while conditional and menu-conflict labels remain distinct',async()=>{
 for(const [name,keyId,regex] of [
  ['Sailor Jerry Spiced Rum','sailor-jerry-spiced-rum',/Reviewed sample lists 40% ABV.*2025 IWSC/i],
  ['Herradura Blanco','herradura-blanco',/Producer label shows 46% ABV/i],
  ['Sagamore Spirit Rye Whiskey','sagamore-spirit-rye-whiskey',/Alternate offered version lists 46.5% ABV.*93 proof.*2024 Maryland Small Batch/i]
 ]){
  const u=await mount('?strength=label-check-needed&q='+encodeURIComponent(name));try{
   const c=u.$('[data-card-id="'+keyId+'"] .card-label-check-note');assert.ok(c);assert.match(c.textContent,regex);
  }finally{u.close();}
 }
});
