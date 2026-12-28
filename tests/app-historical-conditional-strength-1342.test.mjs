import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root} from './app-fixture.mjs';
import {normalizeCatalog, needsLabelCheck, referenceStrengthStudyEligible, sourceMatchedStrength, explicitStrengthUnitEvidence} from '../js/catalog.js';
import {getProductStrengthReference,getAlternateStrengthReference,getAlternateMarketStrengthReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const cases=[
 ['sagamore-spirit-rye-whiskey',41.5,83,'abv-and-proof','august-2018_digital2.pdf','2018'],
 ['jeffersons-ocean-aged-at-sea',45,90,'abv-and-proof','72808004','750 mL'],
 ['wild-turkey-longbranch',43,86,'abv-only','camparigroup.info/usa/wild-turkey/longbranch','43% ABV'],
 ['four-roses-bourbon-formerly-yellow-label',40,80,'abv-and-proof','four-roses-bourbon?productSize=1','80 proof']
];
test('four exact historical or product-specific strength references retain scope, current differences and label checks',()=>{
 for(const [id,abv,proof,scope,url,note] of cases){
  const e=entries.find(e=>e.id===id),ref=getProductStrengthReference(e);
  assert.ok(ref,id);assert.equal(ref.accessed,'2026-12-28');assert.equal(ref.abv,abv);assert.equal(ref.proof,proof);assert.equal(ref.numericScope,scope);
  assert.ok(ref.url.includes(url));assert.ok(ref.supports.includes(note));assert.match(ref.supports,/not.*venue/i);
  assert.equal(needsLabelCheck(e),true);assert.equal(sourceMatchedStrength(e),false);assert.equal(referenceStrengthStudyEligible(e),false);
  assert.deepEqual(explicitStrengthUnitEvidence(e,'abv'),[]);assert.deepEqual(explicitStrengthUnitEvidence(e,'proof'),[]);
  assert.equal(getProductStrengthReference({...e,name:e.name+' other'}),null);
 }
 const sag=entries.find(e=>e.id===cases[0][0]);
 assert.match(getProductStrengthReference(sag).supports,/not.*93-proof Small Batch/i);
 const sa=getAlternateStrengthReference(sag);assert.equal(sa.kind,'version');assert.equal(sa.abv,46.5);assert.equal(sa.proof,93);assert.match(sa.scopeLabel,/2024 Maryland Small Batch/);assert.match(sa.supports,/not.*venue/i);assert.equal(getAlternateMarketStrengthReference(sag),null);
 const four=entries.find(e=>e.id===cases[3][0]),fa=getAlternateStrengthReference(four);assert.equal(fa.kind,'version');assert.equal(fa.abv,50);assert.equal(fa.proof,100);assert.match(fa.scopeLabel,/100-proof version/);assert.match(fa.supports,/not.*venue/i);assert.equal(getAlternateMarketStrengthReference(four),null);
 assert.equal(getProductStrengthReference(entries.find(e=>e.id==='jeffersons-reserve-very-old-very-small-batch-style-bottling')),null);
 assert.equal(entries.filter(needsLabelCheck).length,133);assert.equal(entries.filter(referenceStrengthStudyEligible).length,173);assert.equal(entries.filter(sourceMatchedStrength).length,173);
});
test('Sagamore historical reference is labeled and Longbranch ABV source does not confirm proof or venue bottle',async()=>{
 const u=await mount('?drink=sagamore-spirit-rye-whiskey&compare=wild-turkey-longbranch');
 try{
  const cells=[...u.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];
  assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['label-check','label-check']);
  assert.match(cells[0].textContent,/Alternate offered version lists 46.5% ABV.*93 proof.*2024 Maryland Small Batch/i);
  assert.match(cells[0].querySelectorAll('a')[0].href,/302145418/);assert.match(cells[0].querySelectorAll('a')[1].href,/august-2018_digital2.pdf/);
  assert.match(cells[1].querySelector('.compare-strength-status').textContent,/ABV explicitly sourced.*proof recorded/);
  u.click('[data-action="profile-strength-source-jump"]');
  assert.match(u.$('#profileProductStrengthEvidence').textContent,/Alternate offered strength version.*41.5% ABV.*83 proof.*46.5% ABV.*93 proof.*not verified venue/is);
  assert.match(u.$('#profileProductStrengthEvidence').textContent,/2018.*not.*93-proof Small Batch.*not.*venue/is);
 }finally{u.close();}
});

test('Four Roses alternate core version stays separate from historical Yellow Label and does not change exact recorded search',async()=>{
 const u=await mount('?q='+encodeURIComponent('What proof is Four Roses Bourbon formerly Yellow Label?'));
 try{
  const answer=u.$('#drinkQuestionJump');
  assert.match(answer.textContent,/Recorded reference proof.*80 proof.*40\.0% ABV.*Alternate offered version lists 50% ABV.*100 proof.*100-proof version.*check label/i);
  assert.doesNotMatch(answer.textContent,/Alternate market lists/i);
 }finally{u.close();}
});
