import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes??[];
const by=id=>food.find(d=>d.id===id);
const ids={'beignets':'$12.99','chocolate':'$14.99','date-cake':'$12.99','holy-sunday':'$15.99','elvis':'$13.99'};
const start='#dishPriceStudyStart',answer='#studyAnswer',panel='#studyPanel',key='voodoo:study-session:v1';
const edit=(ui,selector,value)=>{let e=ui.$(selector);e.value=value;e.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const query=(ui,value)=>{let e=ui.$('#dishLookupInput');e.value=value;e.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
async function open(ui,service,q=''){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open);edit(ui,'#dishServiceSelect',service);query(ui,q);}
test('Dessert projection uses only the two exact identical source-backed regular rates',()=>{
 assert.equal(typeof cat.getPublishedDessertDishRate,'function');
 for(const d of food){
  const r=cat.getPublishedDessertDishRate(d);
  if(!Object.hasOwn(ids,d.id)){assert.equal(r,null,d.id);continue;}
  assert.equal(r.rate,ids[d.id]);assert.equal(r.service,'Lunch / Dinner');assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');assert.equal(r.checkedAt,'2026-12-26');
  assert.equal(cat.getPublishedRegularDishRate(d,'Dessert'),null);
 }
 const d=by('beignets');assert.ok(d);
 for(const invalid of [null,{}, {...d,status:'not-found'},{...d,service:'Dessert / Lunch'},{...d,service:'Lunch / Dinner'},{...d,sourceUrl:'https://example.com'}])assert.equal(cat.getPublishedDessertDishRate(invalid),null);
});
test('explicit Dessert local selection shows five known rates and a counted existing practice action',async()=>{
 const ui=await mount();try{
  await open(ui,'Dessert');
  assert.equal(ui.$(start).hidden,false);assert.match(ui.$(start).textContent,/Study published dish prices \(5\)/);
  const rows=[...ui.win.document.querySelectorAll('#dishLookupResults .dish-regular-rate')];
  assert.equal(rows.length,5);assert.deepEqual(rows.map(r=>r.querySelector('strong').textContent).sort(),Object.values(ids).sort());
  for(const r of rows)assert.match(r.textContent,/Lunch \/ Dinner regular/);
  assert.match(ui.$('#dishRegularPriceScope').textContent,/Lunch \/ Dinner/);
  ui.click(start);assert.equal(ui.$(panel).hidden,false);assert.equal(ui.$('#dishLookupResults').hidden,true);assert.equal(ui.$('#dishRegularPriceScope').hidden,true);
  assert.match(ui.$('#studyProgress').textContent,/Lunch \/ Dinner dessert/);assert.equal(ui.$(answer),null);
 }finally{ui.close();}
});
test('Dessert single-card answer displays its two published dayparts, hides clues, pauses and returns exact focus',async()=>{
 const ui=await mount();try{
  await open(ui,'Dessert','Beignets');
  assert.match(ui.$(start).textContent,/\(2\)/,'Holy Sunday includes beignets as a recorded component');query(ui,'Midnight Fortune');
  assert.match(ui.$(start).textContent,/\(1\)/);ui.click(start);
  assert.equal(ui.$('#studyQuestion').textContent,'Midnight Fortune');
  ui.click('[data-action="study-reveal"]');assert.match(ui.$(answer).textContent,/\$14\.99.*Lunch \/ Dinner regular/s);
  assert.match(ui.$(answer).textContent,/2026-12-26.*confirm current price and portion/i);
  assert.equal(ui.$(answer+' a').href,'https://voodoobayou.com/menu/');
  ui.click('[data-action="study-exit"]');assert.equal(ui.win.document.activeElement,ui.$(start));assert.match(ui.$(start).textContent,/Resume published dish prices/);
  edit(ui,'#dishServiceSelect','Lunch');assert.match(ui.$(start).textContent,/Study published dish prices/);edit(ui,'#dishServiceSelect','Dessert');assert.match(ui.$(start).textContent,/Resume/);
  ui.click(start);assert.match(ui.$(answer).textContent,/Lunch \/ Dinner/);ui.click('[data-action="study-exit"]');
  assert.equal(ui.win.localStorage.length,0);query(ui,'zzzxxyyzz');assert.equal(ui.$(start).hidden,true);
 }finally{ui.close();}
});

test('Dessert revealed round survives same-tab reload without merging the separate Lunch checkpoint',async()=>{
 let ui=await mount(),saved;
 try{
  await open(ui,'Lunch','Midnight Fortune');ui.click(start);ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');
  edit(ui,'#dishServiceSelect','Dessert');ui.click(start);ui.click('[data-action="study-reveal"]');
  saved={sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)};
  const rounds=JSON.parse(saved.sessionStorage[key]).rounds;
  assert.ok(rounds['dish-price:Dessert']);assert.ok(rounds['dish-price:Lunch']);assert.doesNotMatch(saved.sessionStorage[key],/\$14\.99/);
 }finally{ui.close();}
 ui=await mount('',saved);
 try{
  await until(()=>ui.$('#dishLookup').open&&!ui.$(start).hidden);
  assert.equal(ui.$('#dishServiceSelect').value,'Dessert');assert.equal(ui.$('#dishLookupInput').value,'Midnight Fortune');
  assert.match(ui.$(start).textContent,/Resume published dish prices/);ui.click(start);
  assert.match(ui.$(answer).textContent,/Lunch \/ Dinner regular/);ui.click('[data-action="study-exit"]');edit(ui,'#dishServiceSelect','Lunch');
  assert.match(ui.$(start).textContent,/Resume published dish prices/);ui.click(start);
  assert.match(ui.$(answer).textContent,/Lunch regular/);assert.doesNotMatch(ui.$(answer).textContent,/Lunch \/ Dinner regular/);
 }finally{ui.close();}
});
test('a shown Dessert combined-rate dish row selects that exact dish and does not reject its valid source scope',async()=>{
 const ui=await mount();try{
  await open(ui,'Dessert','Midnight Fortune');
  const row=ui.$('#dishLookupResults [data-dish="chocolate"]');assert.ok(row);
  assert.equal(row.querySelector('.dish-regular-rate').dataset.service,'Lunch / Dinner');
  row.click();assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'chocolate');
  assert.equal(ui.$('#dishLookup').open,false);assert.match(ui.$('#selectedDishTitle').textContent,/Midnight Fortune/);
  assert.match(ui.$('#selectedDish').textContent,/\$14\.99/);
 }finally{ui.close();}
});
