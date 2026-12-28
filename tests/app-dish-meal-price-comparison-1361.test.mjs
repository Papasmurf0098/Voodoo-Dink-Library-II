import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'))),dish=id=>food.find(d=>d.id===id);
const jump='#foodProgramQueryJump',panel='#dishNamedPriceReference';
test('compare only exact dated regular lunch/dinner amounts and identical printed portions, never divide or infer serving equivalence',()=>{
 const g=cat.compareDishMealPrices(dish('gumbo'));assert.equal(g.lunch.rate,'$11.99 small / $21.99 large');assert.equal(g.dinner.rate,'$12.99 small / $22.99 large');
 assert.deepEqual(g.comparisons.map(r=>[r.label,r.lunchCents,r.dinnerCents,r.differenceCents]),[['small',1199,1299,100],['large',2199,2299,100]]);
 const o=cat.compareDishMealPrices(dish('raw-oysters'));assert.deepEqual(o.comparisons.map(r=>[r.label,r.differenceCents]),[['half dozen',100],['dozen',0]]);
 assert.equal(cat.compareDishMealPrices(dish('cornbread')).comparisons[0].differenceCents,400);
 const missing=cat.compareDishMealPrices(dish('avocado-toast'));assert.equal(missing.lunch,null);assert.equal(missing.dinner,null);assert.deepEqual(missing.comparisons,[]);
 const stale=cat.compareDishMealPrices({...dish('gumbo'),checkedAt:'2026-12-29'});assert.deepEqual(stale.comparisons,[]);
});
test('exact named meal comparison opens the existing price reference with actual separate prices, deltas and source; no drink filters change',async()=>{
 const query='Compare lunch and dinner prices for Gumbo Ya Ya',u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));try{
  await until(()=>!u.$(jump).hidden);const route=u.win.location.href;
  assert.match(u.$(jump).textContent,/Gumbo Ya Ya.*small.*Dinner \$1\.00 higher.*large.*Dinner \$1\.00 higher/is);
  u.click(jump);assert.equal(u.$(panel).hidden,false);const text=u.$(panel).textContent;
  assert.match(text,/Lunch.*\$11\.99 small.*\$21\.99 large.*Dinner.*\$12\.99 small.*\$22\.99 large/is);
  assert.match(text,/small.*Dinner \$1\.00 higher.*large.*Dinner \$1\.00 higher/is);
  assert.match(text,/printed amounts only.*not.*serving.*special.*separate/is);
  assert.match(text,/2026-12-26/);assert.ok(u.$(panel+' a[href="https://voodoobayou.com/menu/"]'));
  assert.equal(u.win.document.activeElement.id,'dishNamedPriceReference');assert.equal(u.win.location.href,route);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.$('#drinkPriceLookupScope').hidden,true);
  u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{u.close();}
});
test('equal dozen rate is distinct from half-dozen difference, and brunch-only dish has no lunch/dinner arithmetic',async()=>{
 let u=await mount('?q='+encodeURIComponent('How much more is Raw Oysters at dinner than lunch?'));try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/half dozen.*Dinner \$1\.00 higher.*dozen.*equal recorded amount/is);u.click(jump);assert.match(u.$(panel).textContent,/half dozen.*Dinner \$1\.00 higher.*dozen.*equal recorded amount/is);}finally{u.close();}
 u=await mount('?q='+encodeURIComponent('Compare lunch and dinner prices for Avocado Toast'));try{await until(()=>!u.$(jump).hidden);u.click(jump);assert.match(u.$(panel).textContent,/No recorded Lunch price.*No recorded Dinner price.*No exact price difference/is);assert.doesNotMatch(u.$(panel).textContent,/\$20/);}finally{u.close();}
});
test('unverified or incomplete exact identity does not produce an inferred meal price comparison',async()=>{
 for(const q of ['Compare lunch and dinner prices for Cajun','Compare lunch and dinner prices for Bellini','Why is Gumbo Ya Ya more expensive at dinner?']){
 const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true);}finally{u.close();}
 }
});
test('optional menu retry restores the exact meal price question and same-tab readout without auto-opening any dish',async()=>{
 const q='Compare dinner and lunch prices for Famous Cornbread',route='?family=Wine&q='+encodeURIComponent(q);let calls=0,saved;
 let u=await mount(route,{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});try{
 await until(()=>!u.$('#foodProgramQueryRetry').hidden);assert.equal(u.$(jump).hidden,true);
 u.click('#foodProgramQueryRetry');await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Famous Cornbread.*Dinner \$4\.00 higher/);assert.equal(u.$('#dishLookup').open,false);
 u.click(jump);assert.match(u.$(panel).textContent,/Lunch regular \$9\.50.*Dinner regular \$13\.50/is);saved=structuredClone(u.win.history.state);
 }finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{
 assert.equal(u.$(panel).hidden,false);assert.match(u.$(panel).textContent,/Dinner \$4\.00 higher/);assert.equal(u.$('#dishSelect').value,'');
 const field=u.$('#dishLookupInput');field.value='Gumbo Ya Ya';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(panel).hidden,true);
 }finally{u.close();}
});
