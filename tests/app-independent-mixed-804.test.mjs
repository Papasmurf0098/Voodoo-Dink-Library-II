import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference as ref} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['old-charter-oak-chinkapin-oak','2021','2020 Chinkapin release','93 proof',3],
 ['widow-jane-oak-apple-wood-aged-rye','2022','45.5%','not later 93-proof',3],
 ['slaughter-house-american-whiskey','2016','88 proof','January 11, 2016',3],
 ['straight-edge-bourbon','2015','84 proof','February 6, 2015',1],
 ['high-noon-black-cherry','2022','4.5%','September 8, 2022',3]
];
test('exact purchased, blind, launch-era and RTD samples never alter primary evidence or unconfirmed venue proof',()=>{
 for(const [id,year,scale,scope,n] of cases){
  const e=get(id),r=ref(e);assert.ok(r,id);
  assert.equal(r.family,e.family);assert.equal(r.name,e.name);
  assert.equal(r.sampleYear,year);assert.ok(r.dateLabel.includes(scale));assert.ok(r.dateLabel.includes(scope));assert.equal(r.rows.length,n);
  assert.equal(ref({...e,duplicateOf:'elsewhere'}),null);assert.equal(ref({...e,family:'Cocktail'}),null);
  assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl),id);
 }
 assert.equal(get('widow-jane-oak-apple-wood-aged-rye').strength.abv,undefined);
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-mixed-804-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,276);assert.equal(ledger.total,281);
 assert.ok(entries.filter(ref).length>=281);
 for(const {id,...r} of ledger.samples)assert.deepEqual(ref(get(id)),r);
});
test('sample-stage search does not borrow adjacent comparison entries or fabricate missing Straight Edge stages',()=>{
 const lines=(id,q,stage)=>tastingMatchLines(get(id),q,stage);
 assert.equal(lines('old-charter-oak-chinkapin-oak','black pepper','Additional aroma').length,1);
 assert.equal(lines('old-charter-oak-chinkapin-oak','cherry','Additional finish').length,1);
 assert.equal(lines('widow-jane-oak-apple-wood-aged-rye','chamomile','Additional palate / texture').length,1);
 assert.equal(lines('widow-jane-oak-apple-wood-aged-rye','chamomile','Additional aroma').length,0);
 assert.equal(lines('slaughter-house-american-whiskey','marmalade','Additional palate / texture').length,1);
 assert.equal(lines('straight-edge-bourbon','campfire','Additional palate / texture').length,1);
 assert.equal(lines('straight-edge-bourbon','campfire','Additional finish').length,0);
 assert.equal(lines('high-noon-black-cherry','cherry','Additional aroma').length,1);
 assert.equal(lines('high-noon-black-cherry','cranberry','Additional references').length,0);
});
test('RTD family supports scoped first independent tasting result, source inspection and exact return',async()=>{
 const ui=await mount('?family=RTD&tasting=1&tastingStage=Additional+finish&q=cherry');
 try{
  const card=ui.$('.card-open[data-drink-id="high-noon-black-cherry"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const n=ui.$('#profileIndependentTasting');
  assert.match(n.textContent,/September 8, 2022.*4.5%/s);assert.match(n.textContent,/not confirmation of the current venue bottle/i);
  assert.equal(n.querySelector('a').href,'https://www.besttastingspirits.com/review-high-noon-tailgate-pack/');
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId==='high-noon-black-cherry');
 }finally{ui.close();}
});

test('explicit weighty mouthfeel is a generic body synonym, not a stated body size',()=>{
 const e=get('slaughter-house-american-whiskey');
 for(const q of ['body','bodied','weight']){
  const lines=tastingMatchLines(e,q,'Additional palate / texture');assert.equal(lines.length,1);assert.match(lines[0].line,/Weighty mouthfeel/);
 }
 for(const q of ['full body','medium body','light body'])assert.equal(tastingMatchLines(e,q,'Additional references').length,0);
});
