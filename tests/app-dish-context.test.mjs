import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes} from '../js/catalog.js';

const data=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
const current=validateFood(data),byId=new Map(current.map(d=>[d.id,d]));
const note=(ui,container)=>ui.$(container+' .dish-menu-context');
const assertNote=(box,dish)=>{
 assert.ok(box,'expected a menu context block for '+dish.id);
 assert.equal(box.querySelector('p').textContent,dish.note);
 assert.match(box.textContent,/Menu context/);
 assert.match(box.textContent,new RegExp(dish.checkedAt));
 const link=box.querySelector('a');
 assert.equal(link?.getAttribute('href'),dish.sourceUrl);
 assert.equal(link?.getAttribute('rel'),'noopener noreferrer');
};
const query=(ui,text)=>{const input=ui.$('#dishLookupInput');input.value=text;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const select=(ui,id)=>{const el=ui.$('#dishSelect');el.value=id;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('standalone green beans show their exact existing note and source without changing components or a zero pairing count',async()=>{
 const ui=await mount('?dish=braised-green-beans');try{
  const dish=byId.get('braised-green-beans');assertNote(note(ui,'#selectedDish'),dish);
  assert.equal(ui.$('#selectedDish > p').textContent,dish.components);
  assert.doesNotMatch(dish.components,/pork|ham|bacon/i);
  assert.match(ui.$('#resultCount').textContent,/^0 profiles$/);
  assert.match(dish.note,/not on the standalone side line.*No standalone recipe or dietary clearance inferred/);
 }finally{ui.close();}
});
test('dish finder signals existing context without indexing note-only ingredients or promoting historical text',async()=>{
 const ui=await mount();try{
  ui.click('#dishLookup summary');query(ui,'green beans');
  const row=ui.$('[data-action="choose-dish"][data-dish="braised-green-beans"]');
  assert.equal(row.querySelector('.dish-menu-context-marker').textContent,'Menu context available');
  assert.doesNotMatch(row.textContent,/Pork marker occurs/);
  query(ui,'pork');
  assert.equal(ui.$('[data-action="choose-dish"][data-dish="braised-green-beans"]'),null);
  assert.ok(ui.$('[data-action="choose-dish"][data-dish="redfish"]'));
  assert.ok(ui.$('[data-action="choose-dish"][data-dish="roast-chicken"]'));
  query(ui,'green beans');ui.click('[data-action="choose-dish"][data-dish="braised-green-beans"]');
  assertNote(note(ui,'#selectedDish'),byId.get('braised-green-beans'));
  assert.equal(ui.win.location.search,'?dish=braised-green-beans');
 }finally{ui.close();}
});
test('exact selected-dish context follows ordinary dish selection, with no stale or historical replacement note',async()=>{
 const ui=await mount('?dish=mac');try{
  assertNote(note(ui,'#selectedDish'),byId.get('corn-ribs'));
  assert.match(ui.$('#selectedDish .legacy-dish-note').textContent,/Stuffed Mac & Cheese.*not found.*Corn Ribs/is);
  assert.doesNotMatch(note(ui,'#selectedDish').textContent,/Kept for old dish links/);
  for(const id of ['watermelon','cornbread','redfish','roast-chicken','burger','oysters-rockefeller','tasso-ham-mac-cheese']){
   select(ui,id);assertNote(note(ui,'#selectedDish'),byId.get(id));
  }
  select(ui,'raw-oysters');assert.equal(note(ui,'#selectedDish'),null);
  assert.ok(ui.$('#selectedDish .dish-service-evidence'));
 }finally{ui.close();}
});
test('exact dish context appears in both paired and unpaired service brief without introducing any new pairing',async()=>{
 const cases=[['red-bull','redfish',false],['chalk-hill','roast-chicken',true]];
 for(const [drink,id,paired] of cases){
  const ui=await mount('?drink='+drink+'&dish='+id);try{
   const brief=ui.$('.service-pairings');assertNote(note(ui,'.service-pairings'),byId.get(id));
   if(!paired)assert.match(brief.textContent,/No reviewed suggestion for Redfish/);
   else assert.match(brief.textContent,/Editorial suggestion.*Confirm reference bottle or recipe/s);
  }finally{ui.close();}
 }
});
test('dish context is not a new source of ingredient or special membership matches',()=>{
 assert.equal(searchDishes(current,'pork').some(d=>d.id==='braised-green-beans'),false);
 assert.equal(searchDishes(current,'molasses').some(d=>d.id==='cornbread'),false);
 assert.equal(searchDishes(current,'feta').some(d=>d.id==='watermelon'),false);
 assert.equal(searchDishes(current,'','program:you-pick-2').length,11);
 assert.equal(searchDishes(current,'','program:happy-hour').length,13);
});
test('missing date and unsafe source cannot create a fake check date, link or executable note markup',async()=>{
 const fixture=structuredClone(data),dish=fixture.dishes.find(d=>d.id==='braised-green-beans');
 dish.note='<img src=x onerror=alert(1)> & exact text';dish.sourceUrl='javascript:alert(1)';delete dish.checkedAt;
 const ui=await mount('?dish=braised-green-beans',{fetch:async path=>new Response(path.endsWith('food.json')?JSON.stringify(fixture):readFileSync(new URL(path,root),'utf8'))});
 try{
  const box=note(ui,'#selectedDish');assert.ok(box);
  assert.equal(box.querySelector('p').textContent,dish.note);
  assert.equal(box.querySelector('img'),null);assert.equal(box.querySelector('a'),null);
  assert.match(box.textContent,/Check date not recorded/);
 }finally{ui.close();}
});
