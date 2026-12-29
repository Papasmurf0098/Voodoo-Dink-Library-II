import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,pause,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const host='#dishNamedPriceCopy',copy='[data-action="copy-exact-food-price"]',fallback='#dishNamedPriceCopyFallback';
const open=async u=>{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');};
const route=q=>'?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q);
const search=(u,q)=>{u.$('#searchInput').value=q;u.win.document.querySelector('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));};
test('exact meal price copy is available beside the selected reader and retains the printed unit and source without private search or unrelated meal',async()=>{
 const u=await mount(route('How much are Raw Oysters at lunch?'));try{
  await open(u);let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t;}}});
  assert.ok(u.$(copy)&&!u.$(host).hidden);u.click(copy);await until(()=>text.length>0);
  assert.match(text,/Raw Oysters · Lunch regular/);assert.match(text,/\$15\.99 half dozen.*\$24\.99 dozen/);assert.match(text,/checked 2026-12-26/);assert.match(text,/https:\/\/voodoobayou\.com\/menu\//);assert.match(text,/confirm current price and portion/i);assert.doesNotMatch(text,/\$16\.99|Dinner regular|family=|[?&]q=/);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.match(u.win.location.search,/family=Wine/);
 }finally{u.close();}
});
test('two named meal price references copy separate exact base amounts, optional extras and dates; active recall conceals the control',async()=>{
 const u=await mount(route('Compare prices of Filet at dinner and Avocado Toast at brunch'));try{
  await open(u);let text='',calls=0;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{calls++;text=t;}}});u.click(copy);await until(()=>text.length>0);
  assert.match(text,/Filet · Dinner regular[\s\S]*\$49\.99[\s\S]*8 oz/);assert.match(text,/Avocado Toast · Brunch regular[\s\S]*\$20[\s\S]*Optional 2 bacon pieces \+\$3, not included in base/);assert.match(text,/Separate printed prices.*not.*serving equivalence/is);assert.doesNotMatch(text,/family=|[?&]q=/);
  const old=u.$(copy);u.click('#dishPriceStudyStart');assert.ok(u.$(host).hidden);old.click();assert.equal(calls,1);u.click('[data-action="study-exit"]');assert.ok(!u.$(host).hidden);
 }finally{u.close();}
});
test('blocked clipboard gives a scoped fallback, clears on close and ignores late denial after a new search',async()=>{
 const u=await mount(route('How much is Filet at dinner?'));try{await open(u);
  Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}});u.click(copy);await until(()=>!u.$(fallback).hidden);const field=u.$(fallback+' textarea');assert.ok(field.readOnly);assert.match(field.value,/Filet · Dinner regular/);assert.equal(u.win.document.activeElement,field);u.click('[data-action="close-exact-food-price-copy"]');assert.equal(field.value,'');assert.ok(u.$(fallback).hidden);assert.equal(u.win.document.activeElement,u.$(copy));
  let reject;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((_,r)=>reject=r)}});u.click(copy);await until(()=>typeof reject==='function');search(u,'Campari');reject(Error('blocked'));await pause(30);assert.ok(u.$(host).hidden);assert.ok(u.$(fallback).hidden);assert.equal(field.value,'');
 }finally{u.close();}
});
test('an absent exact meal or held source never offers a substitute price to copy',async()=>{
 const u=await mount(route('How much is Filet at brunch?'));try{await open(u);assert.ok(u.$(host).hidden);assert.match(u.$('#dishNamedPriceReference').textContent,/no recorded.*Brunch/i);}finally{u.close();}
 const fetch=async path=>{const bytes=readFileSync(new URL(path,root),'utf8');if(!path.endsWith('food.json'))return new Response(bytes);const food=JSON.parse(bytes);food.dishes.find(d=>d.id==='filet').checkedAt='2026-12-27';return new Response(JSON.stringify(food));};
 const v=await mount(route('How much is Filet at dinner?'),{fetch});try{await open(v);assert.ok(v.$(host).hidden);assert.match(v.$('#dishNamedPriceReference').textContent,/price needs recheck/i);assert.doesNotMatch(v.$('#dishNamedPriceReference').textContent,/\$49\.99/);}finally{v.close();}

});
test('explicit same-meal and lunch/dinner price comparisons copy only the recorded comparable printed differences',async()=>{
 for(const [q,expected,excluded] of [
  ['Which is cheaper at dinner: Filet or Cajun Ribeye?',/Filet \$15\.00 lower/,/per oz|equal serving/i],
  ['Compare lunch and dinner prices for Gumbo Ya Ya',/small: Dinner \$1\.00 higher[\s\S]*large: Dinner \$1\.00 higher/,/Brunch regular|per oz/i],
  ['Compare dinner prices for Raw Oysters and Wood-Fired Oysters',/No exact comparable printed amount/,/\$[0-9.]+ lower/]
 ]){
  const u=await mount(route(q));try{await open(u);let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t;}}});u.click(copy);await until(()=>text.length>0);assert.match(text,expected);assert.doesNotMatch(text,excluded);}finally{u.close();}
 }
});
