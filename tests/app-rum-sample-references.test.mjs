import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,until,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const cases=[
 ['bacardi-superior-rum','BACARDÍ Superior Rum','October 29, 2026','40%',/dry.*light.*medium/i,3],
 ['planteray-3-stars','Planteray 3 Stars','November 23, 2026','41.2%',/light.*medium/i,3],
 ['ron-zacapa-no-23','Ron Zacapa No. 23','April 22, 2025','40%',/medium body/i,3],
 ['planteray-stiggins-fancy-pineapple','Planteray Stiggins’ Fancy Pineapple','2025','40%',/coconut.*pineapple/i,2],
 ['diplomatico-reserva-exclusiva','Diplomático Reserva Exclusiva','December 15, 2025','40%',/prune.*toffee/i,3],
 ['sailor-jerry-spiced-rum','Sailor Jerry Spiced Rum','2025','40%',/creamy.*honey/i,2],
];
test('six separate exact rum samples record source/date/strength and never infer a different venue expression or missing finish',()=>{
 for(const [id,name,date,strength,palate,size] of cases){
  const entry=entries.find(e=>e.id===id),ref=getIndependentTastingReference(entry);
  assert.equal(entry.name,name);assert.ok(ref,id);
  assert.ok(ref.dateLabel.includes(date));assert.ok(ref.dateLabel.includes(strength));assert.equal(ref.checkedAt,'2026-12-25');
  assert.equal(ref.rows.length,size);assert.match(ref.rows.find(r=>['Palate','Texture / palate'].includes(r.stage)).line,palate);
  assert.equal(getIndependentTastingReference({...entry,name:name+' Limited Release'}),null);
  assert.equal(getIndependentTastingReference({...entry,family:'Whiskey'}),null);
  assert.ok(!entry.research.sources.some(source=>source.url===ref.sourceUrl),'new distinct source, not duplicated primary audit');
 }
 const zacapa=entries.find(e=>e.id==='ron-zacapa-no-23');
 assert.equal(zacapa.strength.confirmation,'label-required');assert.equal(zacapa.strength.abv,undefined);
 const bacardi=entries.find(e=>e.id==='bacardi-superior-rum');assert.equal(bacardi.strength.confirmation,'label-required');assert.equal(bacardi.strength.abv,undefined);
 const sailor=entries.find(e=>e.id==='sailor-jerry-spiced-rum');
 assert.equal(sailor.strength.abv,46);assert.match(getIndependentTastingReference(sailor).dateLabel,/40%.*46%/);
 for(const id of ['sailor-jerry-spiced-rum','planteray-stiggins-fancy-pineapple'])assert.equal(getIndependentTastingReference(entries.find(x=>x.id===id)).rows.some(r=>r.stage==='Finish'),false);
});
test('new 3 Stars finish is discoverable only in exact recorded review stage, and primary finish remains unestablished',()=>{
 const base={query:'brazil nut',family:'Spirit',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',tastingOnly:true};
 assert.ok(filterCatalog(entries,{...base,tastingStage:'Additional finish'}).some(e=>e.id==='planteray-3-stars'));
 assert.ok(!filterCatalog(entries,{...base,tastingStage:'Additional aroma'}).some(e=>e.id==='planteray-3-stars'));
 assert.match(entries.find(e=>e.id==='planteray-3-stars').tasting.finish,/Not separately established/);
});
test('a 40% market sample is visibly distinguished from Sailor Jerry’s existing 46% product reference',async()=>{
 const ui=await mount('?drink=sailor-jerry-spiced-rum');
 try{
  await until(()=>ui.$('#profileTitle'));
  assert.match(ui.$('.profile-hero__strength').textContent,/46\.0% ABV.*Reference ABV/s);
  const heading=ui.$('#profileIndependentTasting');assert.ok(heading);
  assert.match(heading.textContent,/40%.*46%/s);assert.match(heading.textContent,/not confirmation of the current venue bottle/i);
  assert.doesNotMatch(heading.textContent,/Finish:/);
 }finally{ui.close();}
});
