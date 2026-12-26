import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const dishes=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes;
const additions={
 'vicki-vallencourt':['eggs','redfish','salmon'],
 'blackberry-lemonade':['tomato','chocolate','beignets','cornbread'],
 'san-pellegrino':['carbonara','frenchmen-fried-oysters','cajun-crab-hushpuppies','gravy','crab-benedict','ribeye'],
 'aqua-panna':['garden-district-ceviche','wood-oysters'],
 'abita-root-beer':['date-cake']
};
const nonalcFamilies=new Set(['Mocktail','Water','Soft Drink']);
const reviewed=id=>entries.filter(e=>!e.duplicateOf&&nonalcFamilies.has(e.family)&&e.pairings.restaurant.some(p=>p.dishId===id));
test('sixteen previously uncovered dishes expose exactly their new sourced nonalcoholic option',()=>{
 for(const [drink,ids] of Object.entries(additions))for(const id of ids){
  const found=reviewed(id);assert.deepEqual(found.map(e=>e.id),[drink],id);
  const pair=found[0].pairings.restaurant.find(p=>p.dishId===id);
  assert.equal(pair.conditional,true);assert.equal(pair.name,dishes.find(d=>d.id===id).name);
  assert.ok(pair.editorialReview, id);assert.equal(pair.editorialReview.checkedAt,'2026-12-26');
  assert.equal(pair.editorialReview.foodSourceUrl,'https://voodoobayou.com/menu/');
  assert.ok(found[0].research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
  assert.match(pair.editorialReview.scope,/not a tested pairing/i);assert.match(pair.editorialReview.scope,/not.*dietary/i);
 }
 assert.equal(dishes.filter(d=>d.status==='listed'&&reviewed(d.id).length).length,65);
 assert.deepEqual(reviewed('braised-green-beans'),[]);
});
test('new reasons reflect source scope and do not claim dish alcohol status, cooling or unrecorded preparation',()=>{
 for(const [drink,ids] of Object.entries(additions))for(const id of ids){
  const e=entries.find(e=>e.id===drink),p=e.pairings.restaurant.find(p=>p.dishId===id);
  assert.ok(p?.reason,id);
  assert.doesNotMatch(p.reason,/\b(?:alcohol-free dish|safe for|guaranteed|cools (?:the|chile)|neutralizes capsaicin|no alcohol in)\b/i);
  if(drink==='vicki-vallencourt')assert.doesNotMatch(p.reason,/basil/);
  if(drink==='san-pellegrino')assert.doesNotMatch(p.reason,/lemon-flavored|Essenza/);
 }
});
test('two newly covered seafood dishes share the same recorded mocktail and exact two-dish sources',async()=>{
 const ui=await mount('?dish=redfish&family=Mocktail');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const select=ui.$('#tablePairingSelect');select.value='salmon';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  const cards=[...ui.win.document.querySelectorAll('.table-pairing-open')];assert.deepEqual(cards.map(n=>n.dataset.drinkId),['vicki-vallencourt']);
  const e=entries.find(x=>x.id==='vicki-vallencourt'),rows=e.pairings.restaurant.filter(p=>['redfish','salmon'].includes(p.dishId));
  for(const row of rows)assert.ok(ui.$('#tablePairingResults').textContent.includes(row.reason));
  const study=ui.$('[data-action="study-start-table-pairing"]');assert.match(study.textContent,/Study both dishes \(1\)/);
  ui.click('[data-action="study-start-table-pairing"]');ui.click('[data-action="study-reveal"]');
  const answer=ui.$('#studyAnswer');for(const p of rows)assert.ok(answer.textContent.includes(p.reason));assert.equal(answer.querySelectorAll('.pairing-editorial-evidence').length,2);
  assert.match(answer.textContent,/not a tested pairing/i);
 }finally{ui.close();}
});
