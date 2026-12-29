import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getVintageStrengthReference} from '../js/provenance.js';
import {mount,until} from './app-fixture.mjs';
const d=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
test('Caymus exact guide vintage and Barone Fini exact competition entry retain different evidence authority',()=>{
 for(const [id,year,abv,authority,domain,scope] of [
  ['caymus',2022,14.6,'verified winery guide','napa.guides.winefolly.com',/2022.*Napa Valley.*guide listing/i],
  ['barone-fini',2021,12.5,'competition entry','iwsc.net',/2021.*Valdadige.*IWSC entry/i]
 ]){
  const e=d.find(x=>x.id===id),r=getVintageStrengthReference(e);
  assert.ok(r,id);assert.deepEqual([r.vintage,r.abv,r.authority],[year,abv,authority]);assert.match(r.scopeLabel,scope);assert.ok(r.url.includes(domain));assert.match(r.supports,/not.*venue/i);assert.equal(e.strength.abv,undefined);assert.equal(e.strength.proof,undefined);
 }
 assert.match(getVintageStrengthReference(d.find(e=>e.id==='barone-fini')).supports,/not.*Alto Adige.*not.*venue/i);
 assert.match(getVintageStrengthReference(d.find(e=>e.id==='caymus')).supports,/guide.*not.*venue/i);
});
test('exact Barone Fini question and source show Valdadige entry, not an unqualified producer or venue strength',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Barone Fini Pinot Grigio'));
 try{assert.match(u.$('#drinkQuestionJump').textContent,/2021.*Valdadige.*IWSC entry.*12\.5% ABV.*check bottle/i);u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');assert.match(u.$('[data-requested-vintage-strength]').textContent,/competition entry vintage only.*not the current venue bottle/i);u.click('[data-action="service-strength-source-jump"]');assert.match(u.$('#profileProductStrengthEvidence').textContent,/not.*Alto Adige.*not.*venue/i);}finally{u.close();}
});
