import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getVintageStrengthReference,getIndependentTastingReference} from '../js/provenance.js';
import {mount,until} from './app-fixture.mjs';
const d=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
test('five exact already-reviewed vintage sources now expose their strength without substituting the primary producer reference',()=>{
 const expected={'thomas-schmitt':[2016,10.5],'cave-de-lugny-les-charmes':[2024,12.5],'kim-crawford':[2024,13.5],beeker:[2020,12.5],darioush:[2021,15.4]};
 for(const [id,[year,abv]] of Object.entries(expected)){
  const e=d.find(x=>x.id===id),r=getVintageStrengthReference(e),review=getIndependentTastingReference(e);
  assert.ok(r,id);assert.deepEqual([r.vintage,r.abv,r.authority],[year,abv,'independent review']);
  assert.equal(r.url,review.sourceUrl);assert.match(r.scopeLabel,/review sample/i);assert.match(r.supports,/not.*venue/i);assert.equal(e.strength.abv,undefined);assert.equal(e.strength.proof,undefined);
 }
 assert.match(getVintageStrengthReference(d.find(e=>e.id==='thomas-schmitt')).scopeLabel,/Private Collection.*Qualitätswein.*Mosel/i);
 assert.match(getVintageStrengthReference(d.find(e=>e.id==='darioush')).supports,/2022.*not.*venue/i);
});
test('exact named conditional Riesling answer names the reviewed expression and does not generalize to its label',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Thomas Schmitt Riesling'));
 try{
  assert.match(u.$('#drinkQuestionJump').textContent,/2016.*Private Collection.*Qualitätswein.*Mosel.*10\.5% ABV.*check bottle/i);
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');
  assert.match(u.$('[data-requested-vintage-strength]').textContent,/not the current venue bottle/i);
  u.click('[data-action="service-strength-source-jump"]');assert.match(u.$('#profileProductStrengthEvidence').textContent,/not.*Dry or Kabinett/i);
 }finally{u.close();}
});
