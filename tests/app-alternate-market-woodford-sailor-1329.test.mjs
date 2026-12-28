import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {normalizeCatalog,needsLabelCheck,referenceStrengthStudyEligible,sourceMatchedStrength,explicitStrengthUnitEvidence} from '../js/catalog.js';
import {getAlternateStrengthReference,getProductStrengthReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const woodford='woodford-reserve-kentucky-straight-bourbon-whiskey',sailor='sailor-jerry-spiced-rum';
test('exact lower ABV market and judged sample references flag two profiles without rewriting or deriving proof',()=>{
 for(const [id,kind,recorded,proof,abv,url] of [[woodford,'market',45.2,90.4,43.2,'woodfordreserve.com/fr/whiskey/straight-bourbon-whiskey/'],[sailor,'sample',46,92,40,'iwsc.net/results/detail/162058/']]){
  const e=entries.find(x=>x.id===id),r=getAlternateStrengthReference(e);
  assert.ok(r,id);assert.equal(r.kind,kind);assert.equal(r.recordedAbv,recorded);assert.equal(r.recordedProof,proof);assert.equal(r.abv,abv);assert.equal(r.proof,undefined);
  assert.ok(r.url.includes(url));assert.match(r.supports,/not.*venue|neither.*venue/i);assert.equal(e.strength.abv,recorded);assert.equal(e.strength.proof,proof);
  assert.equal(needsLabelCheck(e),true);assert.equal(sourceMatchedStrength(e),false);assert.equal(referenceStrengthStudyEligible(e),false);
  assert.deepEqual(explicitStrengthUnitEvidence(e,'proof'),[]);
  assert.equal(getAlternateStrengthReference({...e,name:e.name+' Double Oaked'}),null);
  assert.equal(getAlternateStrengthReference({...e,strength:{...e.strength,abv:abv}}),null);
 }
 assert.equal(entries.filter(needsLabelCheck).length,131);assert.equal(entries.filter(referenceStrengthStudyEligible).length,175);assert.equal(entries.filter(sourceMatchedStrength).length,175);
 assert.equal(getProductStrengthReference(entries.find(x=>x.id===sailor)).abv,46);
});
test('Sailor Jerry shows the differing judged sample alongside the exact recorded 46% reference without claiming venue strength',async()=>{
 const u=await mount('?drink='+sailor);
 try{
  u.click('[data-action="profile-strength-source-jump"]');
  const p=u.$('#profileProductStrengthEvidence');
  assert.match(p.textContent,/Recorded reference: 46% ABV · 92 proof.*Reviewed sample: 40% ABV/is);
  assert.match(p.textContent,/not verified venue strength/i);
  const links=[...p.querySelectorAll('a')].map(x=>x.href);
  assert.ok(links.some(url=>url.includes('iwsc.net/results/detail/162058')));
  assert.ok(links.some(url=>url.includes('abc.virginia.gov/products/rum/sailor-jerry-spiced-rum')));
  assert.doesNotMatch(p.textContent,/80 proof/);assert.ok(u.$('[data-action="label-check-queue"]'));
 }finally{u.close();}
});
