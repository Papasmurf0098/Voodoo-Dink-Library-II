import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {getProductStrengthReference} from '../js/provenance.js';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
test('six newly checked exact reference strengths distinguish producer evidence and distributor sheet scope',()=>{
 for(const [id,abv,proof,type] of [['jack-daniels-old-no-7-tennessee-whiskey',40,80,'producer'],['jack-daniels-single-barrel-select',47,94,'producer'],['grey-goose-vodka',40,80,'producer'],['planteray-3-stars',41.2,82.4,'distributor'],['planteray-original-dark',40,80,'distributor'],['planteray-stiggins-fancy-pineapple',40,80,'distributor']]){
  const entry=rows.find(e=>e.id===id),ref=getProductStrengthReference(entry);assert.ok(ref,id);assert.equal(ref.abv,abv);assert.equal(ref.proof,proof);assert.match(ref.type,new RegExp(type));assert.equal(ref.accessed,'2026-12-27');
  if(type==='distributor'){assert.match(ref.url,/pacificedgesales\.com\/.*#page=1$/);assert.match(ref.supports,/ABV only/i);assert.doesNotMatch(ref.supports,/\d+(?:\.\d+)? proof/);}
  assert.equal(getProductStrengthReference({...entry,strength:{...entry.strength,abv:abv+1}}),null);
 }
});
test('Planteray technical sheet opens from practice and source detail with exact checked date and ABV-only scope',async()=>{
 const ui=await mount('?strength=reference&q=Planteray+3+Stars');try{
  ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');const answer=ui.$('#studyAnswer');assert.match(answer.textContent,/41\.2% ABV.*82\.4 proof/s);assert.match(answer.textContent,/checked 2026-12-27/);assert.match(answer.textContent,/ABV only/i);assert.ok(answer.querySelector('a[href*="3stars_product_sheet"][href$="#page=1"]'));
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');const section=ui.$('#profileProductStrengthEvidence');assert.match(section.textContent,/distributor technical product sheet/i);assert.match(section.textContent,/ABV only/i);assert.ok(section.querySelector('a[href$="#page=1"]'));assert.match(ui.$('#latestEvidence').textContent,/2026-12-23/);
 }finally{ui.close();}
});
