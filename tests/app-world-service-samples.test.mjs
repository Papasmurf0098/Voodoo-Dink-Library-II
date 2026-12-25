import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))), byId=id=>entries.find(e=>e.id===id);
const cases=[
 ['suntory-toki','Suntory Toki',null,/November 15, 2026.*43%/,/Light texture.*marzipan/,43],
 ['green-spot','Green Spot',null,/August 25, 2026.*sample proof.*not stated/,/Creamy feel.*coffee-ground/,40],
 ['redbreast-12-year','Redbreast 12 Year','2026',/June 16, 2026.*40%.*not cask strength/,/medium-to-full body.*cinnamon/,40],
 ['jameson-caskmates-stout-edition','Jameson Caskmates Stout Edition','2026',/May 29, 2026.*40%.*not IPA Edition/,/Full body.*maple/,40],
 ['compass-box-peat-monster','Compass Box Peat Monster',null,/August 16, 2025.*46%.*batch and tasting date not stated/,/Creamy texture.*mango/,46],
];
test('five world-whisky samples retain exact standard identities and keep independent strength separate',()=>{
 for(const [id,name,year,date,palate,abv] of cases){
  const e=byId(id);assert.equal(e.name,name);const r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.equal(r.sampleYear,year);assert.match(r.dateLabel,date);assert.match(r.rows[0].line,palate);
  assert.equal(r.checkedAt,'2026-12-25');assert.equal(e.strength.abv,abv);
  assert.deepEqual(r.rows.map(x=>x.stage),['Texture / palate','Aroma','Finish']);
  assert.equal(getIndependentTastingReference({...e,name:name+' Limited Edition'}),null);
  assert.equal(e.research.sources.some(s=>s.url===r.sourceUrl),false);
 }
 assert.equal(getIndependentTastingReference(byId('most-likely-hibiki-japanese-harmony-or-a-venue-shorthand-conflating-toki-and-harmony')),null);
});
test('Japanese blend and peated malt reference stages do not generalize to unidentified or other expressions',()=>{
 const s={family:'Whiskey',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',query:'green banana',tastingOnly:true,tastingStage:'Additional aroma'};
 assert.ok(filterCatalog(entries,s).some(e=>e.id==='suntory-toki'));
 assert.equal(filterCatalog(entries,{...s,tastingStage:'Additional finish'}).some(e=>e.id==='suntory-toki'),false);
 assert.ok(filterCatalog(entries,{...s,query:'mango',tastingStage:'Additional palate / texture'}).some(e=>e.id==='compass-box-peat-monster'));
 assert.equal(filterCatalog(entries,{...s,query:'mango',tastingStage:'Additional aroma'}).some(e=>e.id==='compass-box-peat-monster'),false);
});
test('Green Spot independent review does not assign an unreported sample proof from the primary reference',async()=>{
 const ui=await mount('?drink=green-spot');
 try{
  assert.match(ui.$('#profileIndependentTasting').textContent,/sample proof and tasting date not stated/);
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  assert.match(ui.$('#profileService').textContent,/40\.0% ABV/);
 }finally{ui.close();}
});
