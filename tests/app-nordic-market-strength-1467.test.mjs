import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root,until} from './app-fixture.mjs';
import {normalizeCatalog,needsLabelCheck,referenceStrengthStudyEligible,sourceMatchedStrength,explicitStrengthUnitEvidence} from '../js/catalog.js';
import {getAlternateStrengthReference,getProductStrengthReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const refs=[
 ['buffalo-trace-bourbon',45,90,40,'systembolaget.se/produkt/sprit/buffalo-trace-59501/','Sweden'],
 ['jack-daniels-single-barrel-select',47,94,45,'alko.fi/en/products/174167/jack-daniels-single-barrel-select','Finland'],
];
test('exact Nordic market listings add only explicit alternate ABV, preserve recorded values, and require label checks',()=>{
 for(const [id,abv,proof,alternate,url,market] of refs){
  const e=entries.find(x=>x.id===id),r=getAlternateStrengthReference(e);
  assert.ok(r,id);assert.equal(r.kind,'market');assert.equal(r.abv,alternate);assert.equal(r.proof,undefined);
  assert.equal(e.strength.abv,abv);assert.equal(e.strength.proof,proof);
  assert.ok(r.url.includes(url));assert.ok(r.scopeLabel.includes(market));assert.match(r.supports,/not.*venue|neither.*venue/i);
  assert.ok(getProductStrengthReference(e));assert.equal(needsLabelCheck(e),true);
  assert.equal(referenceStrengthStudyEligible(e),false);assert.equal(sourceMatchedStrength(e),false);
  assert.deepEqual(explicitStrengthUnitEvidence(e,'proof'),[]);assert.deepEqual(explicitStrengthUnitEvidence(e,'abv'),[]);
  assert.equal(getAlternateStrengthReference({...e,name:e.name+' variant'}),null);
  assert.equal(getAlternateStrengthReference({...e,strength:{...e.strength,abv:alternate}}),null);
 }
 assert.equal(entries.filter(getAlternateStrengthReference).length,17);
 assert.equal(entries.filter(needsLabelCheck).length,133);
 assert.equal(entries.filter(referenceStrengthStudyEligible).length,173);
});
test('both distinct market references appear in comparison and original strength evidence without alternate proof inference',async()=>{
 const u=await mount('?drink=buffalo-trace-bourbon&compare=jack-daniels-single-barrel-select');
 try{
  await until(()=>u.$('#compareOutput:not([hidden])'));
  const cells=[...u.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];
  assert.equal(cells.length,2);assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['label-check','label-check']);
  for(const [i,[id,abv,proof,alternate,url]] of refs.entries()){
   assert.match(cells[i].textContent,new RegExp(abv+'(?:\\.0)?% ABV.*'+proof+'(?:\\.0)? proof.*'+alternate+'% ABV','s'));
   assert.ok([...cells[i].querySelectorAll('a')].some(a=>a.href.includes(url)));
  }
  u.click('[data-action="profile-strength-source-jump"]');
  const panel=u.$('#profileProductStrengthEvidence');
  assert.match(panel.textContent,/Recorded reference: 45% ABV · 90 proof.*Another market listing: 40% ABV/is);
  assert.doesNotMatch(panel.textContent,/80 proof/);
  assert.match(panel.textContent,/not verified venue strength/i);
  assert.ok(u.$('[data-action="label-check-queue"]'));
 }finally{u.close();}
});
