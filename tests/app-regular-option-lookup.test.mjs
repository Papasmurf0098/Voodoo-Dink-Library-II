import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import * as catalog from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const ids=ui=>[...ui.$('#dishLookupResults').children].map(n=>n.dataset.dish);
const query=(ui,value)=>{const f=ui.$('#dishLookupInput');f.value=value;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const service=(ui,value)=>{const f=ui.$('#dishServiceSelect');f.value=value;f.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const optionCount=(ui,value)=>ui.$('#dishServiceSelect').querySelector('option[value="'+value+'"]').textContent;
const mode='#dishRegularOptionsOnly';
const regular='#selectedDish .dish-regular-options';
const row=id=>'#dishLookupResults [data-dish="'+id+'"]';
const expected=['carbonara','caesar','mushroom','pear','roast-chicken','roasted-peach-salad'].sort();
const open=async ui=>{ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length>0);};
test('separate exact catalog corpus respects compound choices, requests and regular scope',()=>{
 assert.equal(typeof catalog.searchDishRegularOptions,'function');
 const result=(q='',s='')=>catalog.searchDishRegularOptions(food,q,s).map(d=>d.id).sort();
 assert.deepEqual(result(),expected);
 assert.deepEqual(result('shrimp'),expected);
 assert.deepEqual(result('high life'),['roast-chicken']);
 assert.deepEqual(result('shrimp crab cake'),['roast-chicken']);
 assert.deepEqual(result('shrimp steak'),[]);
 assert.deepEqual(result('herb butter'),['mushroom']);
 assert.deepEqual(result('vegan'),['mushroom']);
 assert.deepEqual(result('allergen'),[]);
 assert.deepEqual(result('cross contact'),[]);
 assert.deepEqual(result('salmon'),['caesar','pear','roasted-peach-salad']);
 for(const s of ['Lunch','Dinner'])assert.deepEqual(result('high life',s),['roast-chicken']);
 for(const s of ['Brunch','Dessert',...Object.keys(catalog.DISH_PROGRAMS)])assert.deepEqual(result('',s),[]);
 assert.equal(catalog.searchDishes(food,'high life').length,0);
 assert.equal(catalog.searchDishRegularOptions(food.map(d=>({...d,regularOptions:undefined})),'').length,0);
});
test('ordinary High Life remains empty; explicit mode shows one source-scoped option and no base price',async()=>{
 const ui=await mount();
 try{
  await open(ui);query(ui,'High Life');
  assert.deepEqual(ids(ui),[]);assert.match(ui.$('#dishLookupCount').textContent,/0 dishes/);
  assert.match(ui.$('label[for="dishRegularOptionsOnly"]').textContent,/1/);
  ui.click(mode);
  assert.deepEqual(ids(ui),['roast-chicken']);
  assert.match(ui.$('label[for="dishLookupInput"]').textContent,/Search recorded regular add-ons/i);
  assert.match(ui.$('#dishLookupInput').placeholder,/High Life/);
  const card=ui.$(row('roast-chicken'));
  assert.match(card.textContent,/High Life \(shrimp and crab cake\)/);
  assert.match(card.textContent,/Regular add-on/i);assert.match(card.textContent,/2026-12-26/);
  assert.doesNotMatch(card.textContent,/\$|published special|Regular menu options available/);
  assert.match(ui.$('#dishRegularOptionsScope').textContent,/not.*special/i);
  assert.match(ui.$('#dishRegularOptionsScope').textContent,/not.*price|prices not/i);
  assert.equal(ui.$('#dishDayShortcutWrap').hidden,true);
  assert.match(optionCount(ui,'Dinner'),/\(1\)/);
  assert.match(optionCount(ui,'program:you-pick-2'),/\(0\)/);
  ui.click(row('roast-chicken'));
  assert.equal(ui.$('#dishSelect').value,'roast-chicken');
  assert.equal(ui.$(regular).open,true);
  assert.equal(ui.win.document.activeElement,ui.$(regular+' summary'));
  assert.equal(ui.$(regular+' a').getAttribute('href'),'https://voodoobayou.com/menu/');
  assert.doesNotMatch(ui.$('#selectedDish > p').textContent,/High Life|shrimp and crab cake/i);
  assert.doesNotMatch(ui.win.location.search,/option|High/);
 }finally{ui.close();}
});
test('matching request is displayed in full with its caveat, never a dietary or allergen claim',async()=>{
 const ui=await mount();
 try{
  await open(ui);ui.click(mode);query(ui,'vegan');assert.deepEqual(ids(ui),['mushroom']);
  const card=ui.$(row('mushroom'));assert.match(card.textContent,/Recorded request.*omit both Grana Padano and herb butter/is);
  assert.match(card.textContent,/not a dietary or allergen guarantee/i);
  assert.doesNotMatch(card.textContent,/Regular add-on: Grana/i);
  query(ui,'allergen');assert.deepEqual(ids(ui),[]);
  query(ui,'herb butter');assert.deepEqual(ids(ui),['mushroom']);
  ui.click(row('mushroom'));assert.equal(ui.$(regular).open,true);assert.match(ui.$(regular).textContent,/not a dietary or allergen guarantee/i);
 }finally{ui.close();}
});
test('prospective counts and recovery honor incompatible service without silently changing it',async()=>{
 const ui=await mount();
 try{
  await open(ui);ui.click(mode);query(ui,'High Life');service(ui,'program:you-pick-2');
  assert.deepEqual(ids(ui),[]);assert.equal(ui.$('#dishServiceSelect').value,'program:you-pick-2');
  assert.match(optionCount(ui,''),/\(1\)/);assert.match(optionCount(ui,'Lunch'),/\(1\)/);
  assert.match(optionCount(ui,'program:happy-hour'),/\(0\)/);
  const recover='[data-recovery="service"]';assert.equal(ui.$(recover).hidden,false);assert.match(ui.$(recover).textContent,/\(1\)/);
  ui.click(recover);assert.deepEqual(ids(ui),['roast-chicken']);assert.equal(ui.$(mode).checked,true);assert.equal(ui.$('#dishLookupInput').value,'High Life');
  service(ui,'Dinner');assert.deepEqual(ids(ui),['roast-chicken']);assert.doesNotMatch(ui.$(row('roast-chicken')).textContent,/\$/);
  assert.equal(ui.$('#dishRegularPriceScope').hidden,true);
  assert.equal(ui.$('#dishProgramPriceScope').hidden,true);
 }finally{ui.close();}
});
test('only matching drinks and empty recoveries retain option corpus',async()=>{
 const ui=await mount('?q=zzzxxyyzz');
 try{
  assert.match(ui.$('#resultCount').textContent,/0 profiles/);
  await open(ui);query(ui,'High Life');ui.click(mode);ui.click('#dishMatchesOnly');
  assert.deepEqual(ids(ui),[]);assert.equal(ui.$('[data-recovery="include"]').hidden,false);
  ui.click('[data-recovery="include"]');assert.deepEqual(ids(ui),['roast-chicken']);assert.equal(ui.$(mode).checked,true);
  assert.equal(ui.$('#searchInput').value,'zzzxxyyzz');
  query(ui,'zzz');assert.equal(ui.$('[data-recovery="query"]').hidden,false);
  ui.click('[data-recovery="query"]');assert.deepEqual(ids(ui).sort(),expected);assert.equal(ui.$(mode).checked,true);
  assert.equal(ui.$('#dishDayShortcutWrap').hidden,true);
 }finally{ui.close();}
});
test('local mode checkpoint restores with no URL/storage or keyboard focus change',async()=>{
 const route='?family=Wine';let checkpoint;const ui=await mount(route);
 try{
  await open(ui);ui.click(mode);query(ui,'High Life');service(ui,'Dinner');
  checkpoint=JSON.parse(JSON.stringify(ui.win.history.state));
  assert.equal(checkpoint.voodoo.dishLookup.regularOptions,true);
  assert.equal(ui.win.location.search,route);assert.equal(ui.win.localStorage.length,0);
 }finally{ui.close();}
 const again=await mount(route,{initialHistory:checkpoint});
 try{
  assert.equal(again.$(mode).checked,true);assert.equal(again.$('#dishLookup').open,true);
  assert.equal(again.$('#dishLookupInput').value,'High Life');assert.equal(again.$('#dishServiceSelect').value,'Dinner');assert.deepEqual(ids(again),['roast-chicken']);
  assert.equal(again.win.document.activeElement,again.win.document.body);
  again.click(mode);assert.deepEqual(ids(again),[]);assert.match(again.$('label[for="dishLookupInput"]').textContent,/dishes or special names/i);assert.equal(again.$('#dishLookupInput').value,'High Life');
 }finally{again.close();}
});
test('stale ordinary row is not accepted after options mode changes without event',async()=>{
 const ui=await mount();
 try{
  await open(ui);query(ui,'cornbread');assert.ok(ui.$(row('cornbread')));
  ui.$(mode).checked=true;
  ui.click(row('cornbread'));
  assert.equal(ui.$('#dishSelect').value,'');assert.equal(ui.win.document.activeElement,ui.$('#dishLookupInput'));
 }finally{ui.close();}
});
test('empty options search can explicitly return to normal corpus with its current query',async()=>{
 const ui=await mount();
 try{
  await open(ui);query(ui,'cornbread');ui.click(mode);assert.deepEqual(ids(ui),[]);
  const recover='[data-recovery="ordinary"]';assert.equal(ui.$(recover).hidden,false);assert.match(ui.$(recover).textContent,/Search dishes/i);
  ui.click(recover);assert.equal(ui.$(mode).checked,false);assert.ok(ids(ui).includes('cornbread'));assert.equal(ui.$('#dishLookupInput').value,'cornbread');
 }finally{ui.close();}
});
