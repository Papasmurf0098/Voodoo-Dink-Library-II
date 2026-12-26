import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,tastingMatchLines,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,until,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['captain-morgan-original-spiced-rum','Captain Morgan Original Spiced Rum',/May 25, 2023.*35%.*vanilla/i,null,'Palate',/vanilla.*clove|clove.*vanilla/i],
 ['rhum-clement-canne-bleue','Rhum Clément Canne Bleue',/May 19, 2024.*50%.*vintage.*unstated/i,null,'Palate',/green bell pepper/i],
 ['cruzan-black-strap-rum','Cruzan Black Strap Rum',/2026.*40%.*date.*unstated/i,null,'Texture / palate',/thin.*treacle|treacle.*thin/i],
 ['goslings-black-seal-rum','Goslings Black Seal Rum',/2020.*40%.*151.*unstated/i,null,'Palate',/sweet/i],
 ['planteray-original-dark','Planteray Original Dark',/July 18, 2021.*40%.*historical/i,'2021','Palate',/cinnamon/i],
 ['the-real-mccoy-5-year-aged-rum','The Real McCoy 5 Year Aged Rum',/September 16, 2025.*40%.*date.*unstated/i,null,'Texture / palate',/full body/i],
];
test('six separately sourced rum samples retain exact identity, date scope and stage observations',()=>{
 for(const [id,name,scope,year,stage,notes] of cases){
  const e=get(id);assert.equal(e.name,name);const r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.equal(r.sampleYear,year);assert.match(r.dateLabel,scope);assert.equal(r.checkedAt,'2026-12-25');
  assert.deepEqual(r.rows.map(x=>x.stage),[stage,'Aroma','Finish']);
  assert.match(r.rows[0].line,notes);assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl));
  assert.equal(getIndependentTastingReference({...e,name:name+' alternate'}),null);
  assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-rum-2026-12-25.json',root),'utf8'));
 assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(x=>x[0]));
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.equal(get('rhum-clement-canne-bleue').strength.confirmation,'label-required');
 assert.equal(get('rhum-clement-canne-bleue').strength.abv,undefined);
 assert.equal(get('cruzan-black-strap-rum').tasting.body,'Full');
 assert.match(get('captain-morgan-original-spiced-rum').tasting.finish,/Not separately established/);
 // Later independently reviewed samples remain separate from these six.
 for(const [id,source,year,scope] of [
  ['wray-nephew-white-overproof-rum','TAG Global Spirits Awards','2024',/White Overproof 63%/],
  ['brugal-anejo','Simon Difford / Difford’s Guide','2013',/Añejo Superior 38%/]
 ]){const e=get(id),r=getIndependentTastingReference(e);assert.equal(r.sourceName,source);assert.equal(r.sampleYear,year);assert.match(r.dateLabel,scope);assert.equal(getIndependentTastingReference({...e,name:e.name+' Variant'}),null);}
});
test('additional rum finish and aroma search use exact supported stages, not all-tasting conflation',()=>{
 const captain=get('captain-morgan-original-spiced-rum');
 assert.ok(tastingMatchLines(captain,'allspice','Additional finish').length);
 assert.deepEqual(tastingMatchLines(captain,'allspice','Additional aroma'),[]);
 const cl=get('rhum-clement-canne-bleue');
 assert.ok(tastingMatchLines(cl,'bell pepper','Additional palate / texture').length);
 assert.deepEqual(tastingMatchLines(cl,'bell pepper','Additional finish'),[]);
 assert.deepEqual(tastingMatchLines(get('cruzan-black-strap-rum'),'full body','Additional references'),[]);
 assert.ok(tastingMatchLines(get('the-real-mccoy-5-year-aged-rum'),'full body','Additional references').length);
});
test('Captain Morgan finish search jumps to the new scoped independent note and leaves primary source unchanged',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+finish&q=allspice');
 try{
  const card=ui.$('#catalogDeck .card-open[data-drink-id="captain-morgan-original-spiced-rum"]');assert.ok(card);
  ui.click('#catalogDeck .card-open[data-drink-id="captain-morgan-original-spiced-rum"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/May 25, 2023.*35%.*not confirmation/is);
  assert.match(ref.textContent,/finish first.*allspice/is);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.besttastingspirits.com/review-captain-morgan-spiced-rum-with-real-madagascar-vanilla/');
 }finally{ui.close();}
});
