import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getVintageStrengthReference} from '../js/provenance.js';
import {mount,until} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
const expected={'far-niente':[2020,14.3],'belle-glos-clark-telephone':[2018,14.7],'sterling-vintners':[2022,14.5],'fleurs-de-prairie':[2024,12.5]};
test('exact dated blind review sample strength remains distinct from winery or current label evidence',()=>{
 for(const [id,[year,abv]] of Object.entries(expected)){
  const entry=entries.find(e=>e.id===id),ref=getVintageStrengthReference(entry);
  assert.ok(ref,id);assert.deepEqual([ref.vintage,ref.abv,ref.authority],[year,abv,'independent review']);
  assert.match(ref.scopeLabel,/review sample/i);assert.match(ref.supports,/not.*venue/i);assert.match(ref.url,/^https:\/\/www\.wineenthusiast\.com\/buying-guide\//);
  assert.equal(entry.strength.abv,undefined);assert.equal(entry.strength.proof,undefined);
 }
});
test('direct strength question and full source distinguish review sample from producer and bottle evidence',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Belle Glos Clark & Telephone Pinot Noir'));
 try{
  assert.match(u.$('#drinkQuestionJump').textContent,/2018.*review sample.*14\.7% ABV.*check bottle/i);
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');
  assert.match(u.$('[data-requested-vintage-strength]').textContent,/independent review vintage only.*not the current venue bottle/i);
  u.click('[data-action="service-strength-source-jump"]');
  assert.match(u.$('#profileProductStrengthEvidence').textContent,/2018.*review sample.*14\.7% ABV.*independent review vintage only/i);
  assert.doesNotMatch(u.$('#profileProductStrengthEvidence').textContent,/documented producer vintage|29\.4 proof/i);
 }finally{u.close();}
});
