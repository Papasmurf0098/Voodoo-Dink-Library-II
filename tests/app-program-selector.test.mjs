import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes,dishServiceContextMatch} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const expected={
 'program:happy-hour':['cornbread','biscuits','gator','eggs','gumbo','pear','burger','garden-district-ceviche','wings','raw-oysters','wood-oysters','frenchmen-fried-oysters','oysters-rockefeller'],
 'program:happy-hour-bar-bites':['cornbread','biscuits','gator','eggs','gumbo','pear','burger','garden-district-ceviche'],
 'program:happy-hour-oysters':['raw-oysters','wood-oysters','frenchmen-fried-oysters','oysters-rockefeller'],
 'program:happy-hour-wings':['wings'],
 'program:you-pick-2':['wings','gumbo','caesar','pear','blackened-chicken-po-boy','shrimp-po-boy','fried-oyster-po-boy','smokey-collards','red-beans-rice','cajun-fries-lunch-special','fried-chicken-lunch-special'],
 'program:wild-oyster-wednesday':['raw-oysters','wood-oysters','frenchmen-fried-oysters','oysters-rockefeller'],
 'program:fat-tuesdays':['wings','prime-rib-po-boy','blackened-chicken-po-boy','shrimp-po-boy','fried-oyster-po-boy'],
 'program:prime-rib-thursday':['cajun-tomahawk','thursday-prime-rib']
};
const ids=(query,scope)=>searchDishes(food,query,scope).map(d=>d.id).sort();
const select=(ui,value)=>{const el=ui.$('#dishServiceSelect');el.value=value;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const query=(ui,value)=>{const el=ui.$('#dishLookupInput');el.value=value;el.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const option=(ui,id)=>[...ui.$('#dishServiceSelect').options].find(o=>o.value===id);
test('recorded special scopes use only exact current dish identities with a retained note',()=>{
 for(const [key,members] of Object.entries(expected))assert.deepEqual(ids('',key),members.slice().sort(),key);
 assert.deepEqual(ids('','program:toString'),[]);assert.deepEqual(ids('','program:__proto__'),[]);
 assert.equal(ids('','Lunch').includes('fried-chicken-lunch-special'),false);assert.equal(ids('','Dinner').includes('thursday-prime-rib'),false);
 assert.deepEqual(ids('','program:prime-rib-thursday'),['cajun-tomahawk','thursday-prime-rib']);
});
test('explicit program scope never combines other program words or note-body ingredients',()=>{
 assert.deepEqual(ids('Wednesday','program:happy-hour'),[]);
 assert.deepEqual(ids('You Pick 2','program:happy-hour'),[]);
 assert.deepEqual(ids('bar bites gumbo','program:happy-hour'),['gumbo']);
 assert.deepEqual(ids('prime rib','program:prime-rib-thursday'),['thursday-prime-rib']);
 assert.deepEqual(ids('tomahawk','program:prime-rib-thursday'),['cajun-tomahawk']);
 assert.deepEqual(ids('single patty','program:happy-hour-bar-bites'),[]);
 const raw=food.find(d=>d.id==='raw-oysters');assert.equal(dishServiceContextMatch(raw,'','program:happy-hour'),'Happy Hour oysters');assert.equal(dishServiceContextMatch(raw,'raw','program:wild-oyster-wednesday'),'Wednesday oyster special');
});
test('named program options count exact groups without altering the drink route, then open the exact menu evidence heading',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const href=ui.win.location.href;ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  assert.match(option(ui,'program:happy-hour').textContent,/Happy Hour \(13\)$/);assert.match(option(ui,'program:you-pick-2').textContent,/You Pick 2.*\(11\)$/);assert.match(option(ui,'program:wild-oyster-wednesday').textContent,/Wild Oyster Wednesdays \(4\)$/);assert.match(option(ui,'program:prime-rib-thursday').textContent,/Prime Rib Thursday \(2\)$/);
  select(ui,'program:you-pick-2');assert.match(ui.$('#dishLookupCount').textContent,/11 dishes/);assert.equal(ui.win.location.href,href);query(ui,'Cajun Fries');assert.deepEqual([...ui.$('#dishLookupResults').children].map(row=>row.dataset.dish),['cajun-fries-lunch-special','blackened-chicken-po-boy','fried-oyster-po-boy','shrimp-po-boy']);
  ui.click('[data-action="choose-dish"][data-dish="cajun-fries-lunch-special"]');assert.equal(ui.$('#dishSelect').value,'cajun-fries-lunch-special');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');assert.equal(ui.$('#resultCount').textContent,'3 profiles');assert.equal(ui.win.document.activeElement.textContent,'You Pick 2 lunch special');
 }finally{ui.close();}
});
test('counted program-only recovery preserves dish lookup words and main selection, including matching-only state',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{ui.click('#dishLookup summary');select(ui,'program:happy-hour');query(ui,'Wednesday');assert.equal(ui.$('#dishLookupResults').children.length,0);assert.match(ui.$('[data-recovery="query"]').textContent,/Clear dish search \(13\)/);assert.match(ui.$('[data-recovery="service"]').textContent,/Show all services \(4\)/);const url=ui.win.location.href;ui.click('[data-recovery="service"]');assert.equal(ui.$('#dishServiceSelect').value,'');assert.equal(ui.$('#dishLookupInput').value,'Wednesday');assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);assert.equal(ui.win.location.href,url);assert.equal(ui.win.document.activeElement.id,'dishServiceSelect');}finally{ui.close();}
});
test('named program local history restores exact selection and query without becoming a shared URL filter',async()=>{
 let ui=await mount('?family=Wine&dish=raw-oysters'),snap;try{ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');select(ui,'program:happy-hour');query(ui,'oysters');assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);snap=ui.win.history.state;assert.ok(snap.voodoo.dishLookup);assert.equal(snap.voodoo.dishLookup.service,'program:happy-hour');assert.equal(new URL(ui.win.location.href).searchParams.has('service'),false);}finally{ui.close();}
 ui=await mount('?family=Wine&dish=raw-oysters',{initialHistory:snap});try{assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour');assert.equal(ui.$('#dishLookupInput').value,'oysters');assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);}finally{ui.close();}
});
