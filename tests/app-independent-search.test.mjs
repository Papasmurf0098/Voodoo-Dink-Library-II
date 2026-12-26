import {EXPECTED_REFERENCE_TOTAL} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {readRoute,routeUrl} from '../js/route.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes;
const base={query:'',family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',tastingOnly:true,tastingStage:'Additional references'};
test('additional reference search is an explicit corpus with exact identity, note word-prefix matching and legacy counts intact',()=>{
 const refs=entries.filter(getIndependentTastingReference);
 assert.equal(refs.length,EXPECTED_REFERENCE_TOTAL);
 assert.deepEqual(filterCatalog(entries,base).map(e=>e.id),refs.map(e=>e.id));
 assert.deepEqual(filterCatalog(entries,{...base,query:'chicory'}).map(e=>e.id).sort(),['appleton-estate-12-year-old-rare-casks','cynar-70-proof']);
 assert.deepEqual(filterCatalog(entries,{...base,query:'lemon oil'}).map(e=>e.id).sort(),['skyy-vodka','teremana-blanco']);
 assert.match(tastingMatchLines(entries.find(e=>e.id==='skyy-vodka'),'lemon oil','Additional aroma')[0].line,/lemon peel/i);
 assert.deepEqual(filterCatalog(entries,{...base,query:'2024'}),[]); // date and source names never become tasting tokens
 assert.deepEqual(filterCatalog(entries,{...base,query:'Drinkhacker'}),[]);
 const rows=tastingMatchLines(refs.find(e=>e.id==='appleton-estate-12-year-old-rare-casks'),'chicory','Additional references');
 assert.deepEqual(rows.map(r=>r.field),['Finish']);
 const counts={families:new Map(),categories:new Map(),dishes:new Map(),tastingStages:new Map(),strengths:new Map(),flavors:new Map(),menuSections:new Map()};
 const state={...base,query:'smoke',flavor:'Herbal'};
 filterCatalog(entries,state,{navigationCounts:counts});
 for(const stage of ['','Palate','Aroma','Body','Finish','Additional references'])
  assert.equal(counts.tastingStages.get(stage)||0,filterCatalog(entries,{...state,tastingStage:stage}).length,stage);
 const route=readRoute('?tasting=1&tastingStage=Additional+references&q=marzipan',entries,food);
 assert.equal(route.tastingStage,'Additional references');
 assert.match(routeUrl('/library/',route),/tastingStage=Additional\+references/);
 assert.equal(readRoute('?training=1&tasting=1&tastingStage=Additional+references',entries,food).tastingStage,'');
});
test('additional tasting search shows source stage and date, opens the actual note, and restores the exact result on close',async()=>{
 const ui=await mount('?q=chicory&tasting=1');
 try{
  const select=ui.$('#tastingStageSelect');
  const additional=[...select.options].find(o=>o.value==='Additional references');
  assert.ok(additional);assert.equal(additional.textContent,'Additional references (2)');
  const previous=ui.$('#resultCount').textContent;
  select.value='Additional references';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  const card=ui.$('[data-card-id="appleton-estate-12-year-old-rare-casks"] .card-tasting-match');assert.match(card.textContent,/Additional.*Beverage Testing Institute.*January 19, 2024/is);
  assert.match(card.textContent,/Finish:.*chicory/i);assert.match(card.textContent,/not.*venue/i);
  const trigger=ui.$('[data-drink-id="appleton-estate-12-year-old-rare-casks"]');
  assert.ok(trigger);trigger.focus();trigger.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/chicory/);
  const close=ui.$('[data-action="close-profile"]');assert.ok(close);close.click();
  await until(()=>!ui.$('#profileTitle')||ui.$('#profileLayer')?.classList.contains('is-open')===false);
  await until(()=>ui.win.document.activeElement?.dataset.drinkId==='appleton-estate-12-year-old-rare-casks');
  assert.equal(ui.$('#tastingStageSelect').value,'Additional references');
  select.value='';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,previous);
 }finally{ui.close();}
});
