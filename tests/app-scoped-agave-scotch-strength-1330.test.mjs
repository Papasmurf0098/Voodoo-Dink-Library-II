import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root} from './app-fixture.mjs';
import {normalizeCatalog,needsLabelCheck,referenceStrengthStudyEligible,sourceMatchedStrength,explicitStrengthUnitEvidence} from '../js/catalog.js';
import {getAlternateStrengthReference,getProductStrengthReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const refs=[
 ['don-julio-blanco',38,40,80,'market','don-julio-blanco-tequila'],
 ['don-julio-reposado',38,40,80,'market','don-julio-reposado-tequila'],
 ['don-julio-70-cristalino',35,40,80,'market','don-julio-70-cristalino-tequila'],
 ['don-julio-1942',38,40,80,'market','don-julio-1942-tequila'],
 ['patron-silver',35,40,80,'market','patron-silver.html'],
 ['laphroaig-10-year',40,43,86,'sample','164794/'],
 ['the-glenlivet-18-year',43,40,80,'sample','81161/']
];
test('seven separately scoped official market or judged sample ABVs require label review without rewriting the exact existing references',()=>{
 for(const [id,abv,recorded,proof,kind,path] of refs){
  const e=entries.find(x=>x.id===id),r=getAlternateStrengthReference(e);
  assert.ok(r,id);assert.equal(r.kind,kind);assert.equal(r.abv,abv);assert.equal(r.proof,undefined);assert.ok(r.url.includes(path));
  assert.equal(e.strength.abv,recorded);assert.equal(e.strength.proof,proof);assert.equal(r.recordedAbv,recorded);assert.equal(r.recordedProof,proof);
  assert.match(r.supports,/not.*venue|neither.*venue/i);
  assert.equal(needsLabelCheck(e),true);assert.equal(sourceMatchedStrength(e),false);assert.equal(referenceStrengthStudyEligible(e),false);
  assert.deepEqual(explicitStrengthUnitEvidence(e,'abv'),[]);assert.deepEqual(explicitStrengthUnitEvidence(e,'proof'),[]);
  assert.equal(getAlternateStrengthReference({...e,name:e.name+' special edition'}),null);
 }
 assert.equal(getAlternateStrengthReference(entries.find(x=>x.id==='patron-extra-anejo')),null);
 assert.equal(getAlternateStrengthReference(entries.find(x=>x.id==='the-glenlivet-12-year')),null);
 assert.equal(entries.filter(needsLabelCheck).length,133);assert.equal(entries.filter(referenceStrengthStudyEligible).length,173);assert.equal(entries.filter(sourceMatchedStrength).length,173);
});
test('exact Don Julio 70 and 1942 comparison reveals different market ABVs without inventing proof or claiming venue rank',async()=>{
 const u=await mount('?drink=don-julio-70-cristalino&compare=don-julio-1942');
 try{
  const cells=[...u.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];
  assert.deepEqual(cells.map(x=>x.dataset.strengthEvidence),['label-check','label-check']);
  assert.match(cells[0].textContent,/40.0% ABV.*80.0 proof.*35% ABV/is);assert.match(cells[1].textContent,/40.0% ABV.*80.0 proof.*38% ABV/is);
  assert.doesNotMatch(cells.map(x=>x.textContent).join(' '),/70 proof|76 proof/);
  assert.match(cells[0].querySelector('a').href,/don-julio-70-cristalino-tequila/);
  assert.match(cells[1].querySelector('a').href,/don-julio-1942-tequila/);
  u.click('[data-action="profile-strength-source-jump"]');const content=u.$('#profileProductStrengthEvidence');
  assert.match(content.textContent,/not verified venue strength/);assert.ok([...content.querySelectorAll('a')].length>=2);
 }finally{u.close();}
});
