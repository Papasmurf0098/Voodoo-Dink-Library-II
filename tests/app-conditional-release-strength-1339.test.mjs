import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root} from './app-fixture.mjs';
import {normalizeCatalog,needsLabelCheck,referenceStrengthEvidence,referenceStrengthStudyEligible,sourceMatchedStrength,explicitStrengthUnitEvidence} from '../js/catalog.js';
import {getProductStrengthReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const refs=[
 ['few-straight-bourbon',46.5,93,'abv-only','FEW-Straight-Bourbon-Whiskey'],
 ['high-west-bourye',46,92,'abv-only','highwest.com/pages/limited-releases'],
 ['michters-us1-single-barrel-straight-rye',42.4,84.8,'abv-and-proof','michters.com/us1-kentucky-straight-rye'],
 ['sazerac-18-year-rye',45,90,'proof-only','Saz18-2025.pdf'],
 ['four-roses-single-barrel',50,100,'proof-only','fourrosesbourbon.com/bourbon/single-barrel'],
 ['heaven-hill-heritage-collection-20-year-bourbon',57.5,115,'proof-only','heaven-hill-heritage-collections-latest-release'],
 ['old-fitzgerald-bottled-in-bond-19-year',50,100,'abv-and-proof','old-fitzgerald-bottled-in-bond-decanter-series-fall-2022-release'],
 ['widow-jane-decadence',45.5,91,'abv-and-proof','with-decadence-bourbon']
];
test('eight exact conditional product strength references retain their numeric fields, dates and release scopes without promoting practice',()=>{
 for(const [id,abv,proof,scope,url] of refs){
  const e=entries.find(e=>e.id===id),r=getProductStrengthReference(e);
  assert.ok(r,id);assert.equal(r.accessed,'2026-12-28');
  assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,scope);assert.ok(r.url.includes(url));assert.match(r.supports,/not.*venue/i);
  assert.ok(referenceStrengthEvidence(e).matching.some(s=>s.url===r.url));
  assert.equal(needsLabelCheck(e),true);assert.equal(sourceMatchedStrength(e),false);assert.equal(referenceStrengthStudyEligible(e),false);
  assert.deepEqual(explicitStrengthUnitEvidence(e,'abv'),[]);assert.deepEqual(explicitStrengthUnitEvidence(e,'proof'),[]);
  assert.equal(getProductStrengthReference({...e,name:e.name+' different variant'}),null);
  assert.equal(getProductStrengthReference({...e,strength:{...e.strength,proof:proof+1}}),null);
 }
 assert.equal(entries.filter(needsLabelCheck).length,131);assert.equal(entries.filter(referenceStrengthStudyEligible).length,175);assert.equal(entries.filter(sourceMatchedStrength).length,175);
 assert.equal(getProductStrengthReference(entries.find(e=>e.id==='jeffersons-reserve-very-old-very-small-batch-style-bottling')),null);
});
test('conditional comparison supports the exact 2023 corn whiskey and 2022 Old Fitzgerald release without clearing their label checks',async()=>{
 const u=await mount('?drink=heaven-hill-heritage-collection-20-year-bourbon&compare=old-fitzgerald-bottled-in-bond-19-year');
 try{
  const cells=[...u.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];
  assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['label-check','label-check']);
  assert.match(cells[0].textContent,/57\.5% ABV.*115\.0 proof.*Label check needed/is);
  assert.match(cells[1].textContent,/50\.0% ABV.*100\.0 proof.*Label check needed/is);
  assert.match(cells[0].querySelector('a').href,/heaven-hill-heritage-collections-latest-release/);
  assert.match(cells[1].querySelector('a').href,/old-fitzgerald-bottled-in-bond-decanter-series-fall-2022-release/);
  u.click('[data-action="profile-strength-source-jump"]');
  const read=u.$('#profileProductStrengthEvidence');assert.match(read.textContent,/Conditional strength reference.*2026-12-28.*not venue bottle or serving confirmation.*2023/is);
  assert.match(read.textContent,/115 proof/);assert.match(read.textContent,/ABV remains the recorded/i);
 }finally{u.close();}
});
