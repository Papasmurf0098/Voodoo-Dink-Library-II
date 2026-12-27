import {expectedQueryCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog,tastingMatchLines,sortCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const s={family:'All',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true,tastingStage:'Additional references'};
const ids=q=>sortCatalog(filterCatalog(entries,{...s,query:q}),'relevance',q,s).map(e=>e.id);
test('additional exact texture rows match body, bodied and weight wording without changing claims or counting absent texture',()=>{
 const full=ids('full body');assert.equal(full.length,expectedQueryCount('full body'));
 assert.deepEqual(full,ids('full bodied'));assert.deepEqual(full,ids('full weight'));
 const medium=ids('medium body');assert.equal(medium.length,expectedQueryCount('medium body'));
 assert.ok(medium.includes('taittinger'));assert.ok(medium.includes('santa-margherita'));assert.deepEqual(medium,ids('medium bodied'));assert.deepEqual(medium,ids('medium weight'));
 const all=ids('body');assert.equal(all.length,expectedQueryCount('body'));assert.deepEqual(all,ids('bodied'));assert.deepEqual(all,ids('weight'));
 assert.ok(full.includes('redbreast-12-year'));assert.ok(full.includes('jameson-caskmates-stout-edition'));assert.ok(full.includes('titos-handmade-vodka'));assert.ok(full.includes('evan-williams-bottled-in-bond-100-proof'));assert.ok(full.includes('whistlepig-piggyback-6-year-rye'));
 assert.ok(!all.includes('teremana-blanco'));assert.ok(!all.includes('st-george-terroir-gin'));
 for(const id of full){
  const entry=entries.find(e=>e.id===id),ref=getIndependentTastingReference(entry);
  const matches=tastingMatchLines(entry,'full body','Additional references');
  assert.ok(matches.some(x=>x.field==='Texture / palate'));
  for(const row of matches)assert.ok(ref.rows.some(x=>x.stage===row.field&&x.line===row.line),'source wording preserved');
 }
 // Aliases never leak into existing broad, primary, ingredient or flavor corpora.
 assert.equal(filterCatalog(entries,{...s,tastingStage:'Body',query:'bodied'}).some(e=>e.id==='evan-williams-bottled-in-bond-100-proof'),false);
});
test('searching for full body surfaces the exact original weight wording on a whiskey card',async()=>{
 const ui=await mount('?q=full+body&family=Whiskey&tasting=1&tastingStage=Additional+references');
 try{
  assert.equal(ui.$('#resultCount').textContent,expectedQueryCount('full body','Additional references','Whiskey')+' profiles');
  assert.match(ui.$('#tastingSearchNote').textContent,/Body, bodied and weight.*explicitly stated/i);
  const card=ui.$('[data-drink-id="whistlepig-piggyback-6-year-rye"]').closest('.catalog-card');
  assert.match(card.querySelector('.card-tasting-match').textContent,/Texture \/ palate:.*full weight/i);
  assert.match(card.querySelector('.card-tasting-match').textContent,/48.28% reference sample/);
 }finally{ui.close();}
});

test('explicit body-size queries never read lightly tannic or medium finish as an unrelated body size',()=>{
 const light=['bacardi-superior-rum','espolon-blanco','old-forester-1870-original-batch','planteray-3-stars','stella'].sort();
 const exact=ids('light body').sort();
 assert.deepEqual(exact,light);
 assert.deepEqual(ids('light bodied').sort(),light);
 assert.deepEqual(ids('light weight').sort(),light);
 const zacapa=entries.find(e=>e.id==='ron-zacapa-no-23');
 assert.ok(ids('medium body').includes(zacapa.id));
 assert.ok(!ids('light body').includes(zacapa.id));
 assert.deepEqual(tastingMatchLines(zacapa,'light body','Additional references'),[]);
 for(const id of light){
  const e=entries.find(x=>x.id===id);
  const match=tastingMatchLines(e,'light body','Additional references');
  assert.ok(match.length);
  const expectedWording=id==='old-forester-1870-original-batch'?/light body and thin mouthfeel/i:id==='stella'?/light to medium body/i:/light-to-medium/i;
  assert.ok(match.every(r=>r.field==='Texture / palate'&&expectedWording.test(r.line)));
 }
 assert.deepEqual(ids('light body vanilla').sort(),light.filter(id=>['bacardi-superior-rum','old-forester-1870-original-batch','planteray-3-stars'].includes(id)));
 const nav={families:new Map(),categories:new Map(),dishes:new Map(),tastingStages:new Map(),strengths:new Map(),flavors:new Map()};
 const state={...s,query:'light body'};
 const results=filterCatalog(entries,state,{navigationCounts:nav});
 assert.equal(results.length,5);assert.equal(nav.additionalReferenceCount,5);
 assert.equal(nav.tastingStages.get('Additional references'),5);
 assert.equal(nav.tastingStages.get('Additional palate / texture'),5);
 assert.equal(nav.tastingStages.get('Additional finish')||0,0);
 assert.equal(nav.tastingStages.get('Additional aroma')||0,0);
});


test('light-body search card and stage counts show the documented range, not a different texture descriptor',async()=>{
 const ui=await mount('?q=light+body&family=Spirit&tasting=1&tastingStage=Additional+references');
 try{
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  assert.equal(ui.$('[data-drink-id="ron-zacapa-no-23"]'),null);
  assert.match(ui.$('#tastingSearchNote').textContent,/size phrases match recorded body ranges, not finish length/);
  const card=ui.$('[data-drink-id="planteray-3-stars"]').closest('.catalog-card');
  assert.match(card.querySelector('.card-tasting-match').textContent,/Texture \/ palate:.*Light-to-medium body/i);
  assert.doesNotMatch(card.querySelector('.card-tasting-match').textContent,/Finish:/);
  assert.equal([...ui.$('#tastingStageSelect').options].find(o=>o.value==='Additional finish').textContent,'Additional finish (0)');
 }finally{ui.close();}
});
