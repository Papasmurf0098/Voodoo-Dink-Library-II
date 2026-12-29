import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getNonVintageStrengthReference,getVintageStrengthReference,getAlternateNonVintageStrengthReference} from '../js/provenance.js';
import {strengthScope,sourceMatchedStrength,referenceStrengthStudyEligible,explicitStrengthUnitEvidence} from '../js/catalog.js';
import {mount,until} from './app-fixture.mjs';
const d=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
test('exact Opera Prima Brut US product specification remains distinct from a non-vintage review or competition sample',()=>{
 const e=d.find(x=>x.id==='opera-prima'),ref=getNonVintageStrengthReference(e);
 assert.ok(ref);assert.deepEqual([ref.abv,ref.kind,ref.authority],[11,'producer','producer']);assert.match(ref.scopeLabel,/Brut.*US producer.*vintage not stated/i);assert.match(ref.supports,/not.*competition sample.*not.*venue/i);assert.match(ref.url,/operaprimausa\.com\/products\/brut/);
 assert.equal(getVintageStrengthReference(e),null);assert.equal(getAlternateNonVintageStrengthReference(e),null);assert.equal(e.strength.abv,undefined);assert.equal(strengthScope(e.strength),'unconfirmed');assert.equal(sourceMatchedStrength(e),false);assert.equal(referenceStrengthStudyEligible(e),false);assert.deepEqual(explicitStrengthUnitEvidence(e,'abv'),[]);
});
test('named Opera Prima ABV, source return and copy explicitly attribute the producer specification, not review evidence',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Opera Prima Brut Sparkling Wine'));
 try{
  const text=u.$('#drinkQuestionJump').textContent;assert.match(text,/US producer specification.*vintage not stated.*11% ABV.*producer specification only.*check bottle/i);assert.doesNotMatch(text,/review listing only|22 proof/);
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');assert.match(u.$('[data-requested-nonvintage-strength]').textContent,/producer specification only.*not the current venue bottle/i);
  u.click('[data-action="service-strength-source-jump"]');const evidence=u.$('[data-nonvintage-strength-reference]');assert.match(evidence.textContent,/11% ABV.*producer specification only.*not confirmation of the current venue bottle/i);assert.doesNotMatch(evidence.textContent,/Independent review listing only/);
  let copied='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied=t}});u.click('[data-action="copy-profile-label-checklist"]');await until(()=>!!copied);
  assert.match(copied,/Documented producer cuvée specification:.*11% ABV.*not the current venue bottle/i);assert.doesNotMatch(copied,/Documented non-vintage review listing|22 proof|Recorded product reference:/);
 }finally{u.close();}
});
