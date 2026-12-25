import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {normalizeCatalog,searchDishes} from '../js/catalog.js';
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const food=read('data/food.json');
const ids=['crawfish-cornbread-stuffing','smokey-collards','scalloped-potatoes','braised-green-beans','cajun-waffle-fries','tasso-ham-mac-cheese','red-beans-rice','charred-broccolini-cauliflower'];
const current=validateFood(food);
const byId=new Map(current.map(d=>[d.id,d]));
test('eight standalone regular sides keep source-specific names and pork markers without invented ingredients or pairings',()=>{
 for(const id of ids){
  const d=byId.get(id);assert.ok(d,id);assert.equal(d.status,'listed');assert.equal(d.service,'Lunch / Dinner');assert.equal(d.menuSection,'Sides');assert.equal(d.checkedAt,'2026-12-25');
  assert.equal(d.sourceUrl,'https://voodoobayou.com/menu/');assert.deepEqual(d.legacyIds,[]);
 }
 assert.match(byId.get('tasso-ham-mac-cheese').components,/Dinner menu.*pork/i);
 assert.deepEqual(byId.get('tasso-ham-mac-cheese').aliases,['Tasso Mac & Cheese']);
 for(const id of ['smokey-collards','red-beans-rice'])assert.match(byId.get(id).components,/pork/i);
 assert.match(byId.get('charred-broccolini-cauliflower').components,/pecan romesco.*Parmesan.*pepitas.*olive oil/i);
 assert.match(byId.get('braised-green-beans').components,/standalone.*not specified/i);
 assert.doesNotMatch(byId.get('braised-green-beans').components,/pork|bacon|ham/i);
 const old=food.dishes.find(d=>d.id==='mac');assert.equal(old.status,'not-found');assert.equal(old.replacedBy,'corn-ribs');assert.equal(old.components,'Chipotle cheddar, smoked pork belly and crema');
 const catalog=normalizeCatalog(read('data/drinks.json')),reviewed='charred-broccolini-cauliflower';
 assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId===reviewed)).map(e=>e.id).sort(),['kim-crawford','mannequin','opera-prima','san-pellegrino','stella']);
 assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='tasso-ham-mac-cheese')).map(e=>e.id).sort(),['opera-prima','san-pellegrino','stella']);
 assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='cajun-waffle-fries')).map(e=>e.id).sort(),['laurent-perrier-brut-champagne','opera-prima','san-pellegrino']);
 assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='smokey-collards')).map(e=>e.id).sort(),['beeker','kim-crawford','san-pellegrino']);
 assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='red-beans-rice')).map(e=>e.id).sort(),['mannequin','meiomi','san-pellegrino']);
 assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='scalloped-potatoes')).map(e=>e.id).sort(),['far-niente','san-pellegrino']);
 assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='crawfish-cornbread-stuffing')).map(e=>e.id).sort(),['san-pellegrino','santa-margherita']);
 assert.ok(!catalog.some(e=>e.pairings.restaurant.some(p=>p.dishId==='braised-green-beans')),'the remaining sparse side retains no inferred relationships');
});
test('recorded Sides section, meal and exact Tasso names are searchable without replacing old mac',()=>{
 for(const service of ['','Lunch','Dinner'])assert.deepEqual(searchDishes(current,'sides',service).map(d=>d.id).sort(),ids.slice().sort());
 assert.deepEqual(searchDishes(current,'sides','Brunch'),[]);
 for(const q of ['Tasso Mac','Tasso Ham Mac','Tasso Mac & Cheese','Tasso Ham Mac & Cheese'])
  assert.deepEqual(searchDishes(current,q).map(d=>d.id),['tasso-ham-mac-cheese']);
 assert.equal(searchDishes(current,'Stuffed Mac & Cheese').length,0);
 assert.deepEqual(searchDishes(current,'sides ham').map(d=>d.id),['tasso-ham-mac-cheese']);
});
test('menu side lookup exposes zero suggestions as a valid selection and counted dish-only recovery keeps the original tasting query',async()=>{
 const ui=await mount('?family=Whiskey&q=cinnamon&tasting=1&tastingStage=Palate');
 try{
  assert.equal(ui.$('#resultCount').textContent,'14 profiles');
  ui.click('#dishLookup summary');const input=ui.$('#dishLookupInput');input.value='sides';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/8 dishes/);
  const tasso='[data-action="choose-dish"][data-dish="tasso-ham-mac-cheese"]';
  assert.match(ui.$(tasso).textContent,/Tasso Ham Mac.*Dinner menu.*pork.*Sides.*Lunch \/ Dinner.*3 reviewed drink suggestions/is);
  const side='[data-action="choose-dish"][data-dish="braised-green-beans"]';ui.click(side);
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.match(ui.$('#selectedDish').textContent,/Braised Green Beans.*Sides.*Lunch \/ Dinner.*0 reviewed drink suggestions/is);
  assert.match(ui.$('.empty-state').textContent,/No reviewed pairings for Braised Green Beans/);
  assert.match(ui.$('[data-action="clear-dish-only"]').textContent,/Clear dish only \(14\)/i);
  ui.click('[data-action="clear-dish-only"]');
  assert.equal(ui.$('#resultCount').textContent,'14 profiles');
  const p=new URL(ui.win.location.href).searchParams;
  assert.equal(p.has('dish'),false);assert.equal(p.get('family'),'Whiskey');assert.equal(p.get('tastingStage'),'Palate');assert.equal(p.get('q'),'cinnamon');
  assert.equal(ui.win.document.activeElement.id,'resultCount');
 }finally{ui.close();}
});
test('invalid menu-section fields are rejected rather than rendered as objects',()=>{
 const broken=structuredClone(food);broken.dishes[0].menuSection={name:'Sides'};
 assert.throws(()=>validateFood(broken),/invalid dishes/);
});
test('unpaired side recovery never offers stale count after a pending new query',async()=>{
 const ui=await mount('?dish=braised-green-beans&family=Whiskey&q=cinnamon&tasting=1&tastingStage=Palate');
 try{
  const button=ui.$('[data-action="clear-dish-only"]');assert.ok(button);
  const field=ui.$('#searchInput');field.value='unmatchable-synthetic-query';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(button.hidden,true);button.click();
  await until(()=>!ui.$('[data-action="clear-dish-only"]'));
  assert.equal(ui.$('#dishSelect').value,'braised-green-beans');
  assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'unmatchable-synthetic-query');
  assert.match(ui.$('.empty-state').textContent,/No reviewed pairings/);
  assert.ok(ui.$('.empty-state [data-action="remove-filter"][data-filter="dish"]'),'uncounted clear remains available');
 }finally{ui.close();}
});
