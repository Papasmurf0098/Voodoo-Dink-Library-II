import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference as ref} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {expectedReferenceIds,referenceIdsAfterCount} from './reference-expectations.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['rough-rider-happy-warrior-straight-bourbon-cask-strength','2026','Batch 35','114 proof'],
 ['rough-rider-the-big-stick-cask-strength-rye','2026','Batch 43','121 proof'],
 ['amador-double-barrel-bourbon','2017','historical','86.8 proof'],
 ['rough-rider-bourbon','2026','conditional expression comparison','90 proof'],
 ['patron-extra-anejo','2023','standard three-year core Extra Añejo','40%']
];
test('five exact distinct reviewed samples retain batch, expression, historic proof and source boundaries',()=>{
 for(const [id,year,...terms] of cases){
  const e=get(id),r=ref(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.equal(r.family,e.family);
  assert.equal(r.sampleYear,year);for(const term of terms)assert.ok(r.dateLabel.includes(term),id+' '+term);
  assert.deepEqual(r.rows.map(x=>x.stage),['Texture / palate','Aroma','Finish']);
  assert.equal(ref({...e,name:e.name+' different release'}),null);assert.equal(ref({...e,duplicateOf:'old'}),null);
  assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl),id);
 }
 for(const [id] of cases.slice(0,3))assert.equal(get(id).strength.abv,undefined,id+' reviewed sample proof not venue proof');
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-mixed-808-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,281);assert.equal(ledger.total,286);
 for(const {id,...sample} of ledger.samples)assert.deepEqual(ref(get(id)),sample);
 assert.ok(entries.filter(ref).length>=286);
 assert.deepEqual(referenceIdsAfterCount(281).slice(0,5).sort(),cases.map(x=>x[0]).sort());
 for(const [id] of cases)assert.ok(expectedReferenceIds().includes(id));
});
test('stage matches preserve exact distinct reviews and never infer venue allergens or missing body size',()=>{
 const lines=(id,q,stage)=>tastingMatchLines(get(id),q,stage);
 assert.equal(lines(cases[0][0],'mushroom','Additional aroma').length,1);assert.equal(lines(cases[0][0],'mushroom','Additional finish').length,1);
 assert.equal(lines(cases[1][0],'green peppercorn','Additional finish').length,1);assert.equal(lines(cases[1][0],'green peppercorn','Additional aroma').length,0);
 assert.equal(lines(cases[2][0],'saffron','Additional palate / texture').length,1);assert.equal(lines(cases[2][0],'saffron','Additional finish').length,0);
 assert.equal(lines(cases[3][0],'fig','Additional palate / texture').length,1);assert.equal(lines(cases[3][0],'fig','Additional finish').length,0);
 assert.equal(lines(cases[4][0],'almond','Additional palate / texture').length,1);
 assert.equal(lines(cases[4][0],'almond','Additional finish').length,0);
 assert.match(ref(get(cases[4][0])).dateLabel,/not ingredient or allergy evidence/);
 assert.equal(lines(cases[3][0],'light body','Additional references').length,0);
});
test('exact batch-specific Happy Warrior note opens from independent aroma search and returns to exact card',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+aroma&q=mushroom');
 try{
  const card=ui.$('.card-open[data-drink-id="rough-rider-happy-warrior-straight-bourbon-cask-strength"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const n=ui.$('#profileIndependentTasting');assert.match(n.textContent,/Batch 35.*114 proof/s);assert.match(n.textContent,/not confirmation of the current venue bottle/i);
  assert.equal(n.querySelector('a').href,'https://breakingbourbon.com/review/rough-rider-the-happy-warrior-bourbon');
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId===cases[0][0]);
 }finally{ui.close();}
});
