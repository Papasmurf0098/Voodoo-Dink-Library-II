import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const by=id=>validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'))).find(d=>d.id===id);
const jump='#foodProgramQueryJump',panel='#dishNamedPriceReference';
test('regular serving source is separately dated and not tied to an older price audit; no special, future listing or changed-source spill',()=>{
 const dish=by('ribeye');
 const row=cat.getPublishedRegularDishServing(dish,'Dinner');
 assert.deepEqual(row,{text:'16 oz bone-in',checkedAt:'2026-12-28',sourceUrl:'https://voodoobayou.com/menu/'});
 assert.deepEqual(cat.getPublishedRegularDishServing({...dish,checkedAt:'2026-12-27'},'Lunch'),row);
 assert.equal(cat.getPublishedRegularDishRate({...dish,checkedAt:'2026-12-27'},'Lunch'),null);
 for(const service of ['Brunch','program:prime-rib-thursday',''])assert.equal(cat.getPublishedRegularDishServing(dish,service),null);
 for(const d of [{...dish,checkedAt:'2026-12-29'},{...dish,sourceUrl:'https://example.com'},{...dish,status:'historical'},by('fried-chicken-lunch-special')])assert.equal(cat.getPublishedRegularDishServing(d,'Lunch'),null);
});
test('exact portion question immediately answers in ordinary service, opens same source panel and preserves selected pairing dish and filters',async()=>{
 const q='How many ounces is Cajun Ribeye?',route='?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q);let u=await mount(route);
 try{
  await until(()=>!u.$(jump).hidden);const original=u.win.location.href;
  assert.match(u.$(jump).textContent,/Cajun Ribeye.*16 oz bone-in.*regular.*2026-12-28/is);
  u.click(jump);assert.equal(u.$(panel).hidden,false);assert.equal(u.win.document.activeElement.id,'dishNamedPriceReference');
  assert.match(u.$(panel).textContent,/Cajun Ribeye.*16 oz bone-in.*Lunch.*Dinner.*2026-12-28.*not.*actual.*served/is);
  assert.ok(u.$(panel+' a[href="https://voodoobayou.com/menu/"]'));
  assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,original);
  u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{u.close();}
 u=await mount('?q='+encodeURIComponent('How many pieces come with Chicken and Biscuit?'));try{
  await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Chicken and Biscuit.*4 pieces.*regular/is);
 }finally{u.close();}
});
test('unknown exact regular amount or incompatible requested unit is a stated evidence gap; no partial, special, or drink substitution',async()=>{
 for(const q of ['How big is Brick Oven Roasted Chicken?','How many pieces is Filet?']){
  let u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/no recorded.*regular.*portion/is);u.click(jump);assert.match(u.$(panel).textContent,/No recorded.*regular.*portion/is);assert.doesNotMatch(u.$(panel).textContent,/8 oz|\$\d/);}finally{u.close();}
 }
 for(const q of ['How big is Cajun?','How big is Thursday Tomahawk?','How big is Bellini?','How many pieces come with Two-piece Fried Chicken (You Pick 2)?']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true,q);}finally{u.close();}
 }
});
test('older printed regular serving labels remain available, with original dates and no conversion; optional menu retry and same-tab return preserve question',async()=>{
 for(const [q,expected] of [['How many pieces come with Hickory Smoked Chicken Wings?',/8 wings.*2026-12-26/],['How big is Raw Oysters?',/half dozen or dozen.*2026-12-26/]]){
  const u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,expected);}finally{u.close();}
 }
 const q='How big is Hanger Steak?',route='?family=Wine&q='+encodeURIComponent(q);let calls=0,saved;
 let u=await mount(route,{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{await until(()=>!u.$('#foodProgramQueryRetry').hidden);assert.equal(u.$(jump).hidden,true);u.click('#foodProgramQueryRetry');await until(()=>!u.$(jump).hidden);u.click(jump);assert.match(u.$(panel).textContent,/8 oz bone-in/);saved=structuredClone(u.win.history.state);}finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{assert.equal(u.$(panel).hidden,false);assert.match(u.$(panel).textContent,/8 oz bone-in/);const field=u.$('#dishLookupInput');field.value='gumbo';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(panel).hidden,true);u.click(jump);assert.equal(u.$(panel).hidden,false);}finally{u.close();}
});
