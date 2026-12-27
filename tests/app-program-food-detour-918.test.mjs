import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const open='#programFoodReferenceOpen',back='#programFoodReferenceBack';
test('Happy Hour and Fat Tuesday beverage charts open their independently counted food program, without changing selected dish or drink query',async()=>{
 for(const [query,service,num] of [['happy hour menu','program:happy-hour',13],['fat tuesday drinks','program:fat-tuesdays',5]]){
  const ui=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));try{
   const url=ui.win.location.href;const card=ui.$(open);assert.ok(card);await until(()=>!card.hidden);assert.equal(card.hidden,false);assert.match(card.textContent,new RegExp('\\('+num+'\\)'));
   ui.click(open);await until(()=>ui.win.document.activeElement.id==='dishServiceSelect');assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.$('#dishServiceSelect').value,service);assert.equal(ui.$('#dishLookupInput').value,'');assert.equal(ui.$('#dishMatchesOnly').checked,false);assert.match(ui.$('#dishLookupCount').textContent,new RegExp(num+' dishes'));
   assert.equal(ui.win.location.href,url);assert.equal(ui.$('#searchInput').value,query);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$(back).hidden,false);
   ui.click(back);assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');assert.equal(ui.$('#dishServiceSelect').value,service);assert.equal(ui.win.location.href,url);
   const field=ui.$('#dishServiceSelect');field.value='Dinner';field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(back).hidden,true);
  }finally{ui.close();}
 }
});
test('ambiguous or unsupported beverage program and pending optional food never advertise unrelated food scope or stale action',async()=>{
 for(const q of ['bourbon bash drinks','brunch drink special','monthly whiskey flights','high noon buckets','daily drink specials']){
  const ui=await mount('?q='+encodeURIComponent(q));try{assert.ok(ui.$(open));assert.equal(ui.$(open).hidden,true,q);}finally{ui.close();}
 }
 let release;const pending=new Promise(resolve=>release=resolve);
 const ui=await mount('?q=happy%20hour%20menu',{fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});try{
  assert.equal(ui.$(open).hidden,true);release(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$(open).hidden);
  const field=ui.$('#searchInput');field.value='gin';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$(open).click();assert.equal(ui.$('#dishLookup').open,false);await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='gin'&&ui.$('#dailyDrinkReference').hidden);assert.equal(ui.$(back).hidden,true);
 }finally{release(new Response(readFileSync(new URL('data/food.json',root),'utf8')));ui.close();}
});
test('food detour and return are unavailable during beverage recall and restored on pause',async()=>{
 const ui=await mount('?q=fat%20tuesday%20drinks');try{
  await until(()=>!ui.$(open).hidden);ui.click(open);assert.equal(ui.$(back).hidden,false);ui.click('[data-action="study-start-price"]');assert.equal(ui.$(open).hidden,true);assert.equal(ui.$(back).hidden,true);ui.$(back).click();assert.ok(ui.$('#studyQuestion'));
  ui.click('[data-action="study-exit"]');assert.equal(ui.$(open).hidden,false);assert.equal(ui.$(back).hidden,false);
 }finally{ui.close();}
});
