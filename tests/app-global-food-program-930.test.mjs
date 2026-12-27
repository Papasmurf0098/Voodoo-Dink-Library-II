import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as cat from '../js/catalog.js';
import {mount,until,root} from './app-fixture.mjs';
const jump='#foodProgramQueryJump';
const cases=[['happy hour food','program:happy-hour',13],['Happy Hour bar bites','program:happy-hour-bar-bites',8],['happy hour oysters','program:happy-hour-oysters',4],['happy hour wings','program:happy-hour-wings',1],['you pick 2','program:you-pick-2',11],['wild oyster wednesdays','program:wild-oyster-wednesday',4],['fat tuesday food','program:fat-tuesdays',5],['prime rib thursday','program:prime-rib-thursday',2]];
test('global food program intent is confined to exact separate menu headings and explicit food wording',()=>{
 assert.equal(typeof cat.exactFoodProgramQuery,'function');for(const [q,service] of cases)assert.equal(cat.exactFoodProgramQuery(q),service);
 for(const q of ['happy hour','happy hour menu','happy hour drinks','fat tuesday drinks','fat tuesdays','prime rib','wild oyster','you pick','brunch special','bourbon bash','constructor','happy hour oysters cocktail'])assert.equal(cat.exactFoodProgramQuery(q),'',q);
});
test('food program search offers exact count without changing the drink selection; opening local lookup preserves global query',async()=>{
 for(const [q,service,count] of cases){
  const ui=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{await until(()=>!ui.$(jump).hidden);
   const original=ui.win.location.href;assert.match(ui.$(jump).textContent,new RegExp('\\('+count+' dish(?:es)?\\)'));assert.equal(ui.$('#dishLookup').open,false);
   ui.click(jump);await until(()=>ui.$('#dishLookup').open);assert.equal(ui.$('#dishServiceSelect').value,service);assert.match(ui.$('#dishLookupCount').textContent,new RegExp('^'+count+' dish(?:es)?'));assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,original);assert.equal(ui.win.document.activeElement.id,'dishServiceSelect');
   if(count>1){const f=ui.$('#dishLookupInput');f.value='oysters';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.match(ui.$(jump).textContent,/Return to/);ui.click(jump);assert.equal(f.value,'oysters');}
  }finally{ui.close();}
 }
});
test('zero genuine drink results focus the exact food action, not generic empty results; ordinary names and pending food never imply program',async()=>{
 const ui=await mount('?family=RTD');try{
  const f=ui.$('#searchInput');f.value='you pick 2';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');assert.equal(ui.$('#dishLookup').open,false);
  f.value='Cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(jump).hidden,true);ui.$(jump).click();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Cabernet');assert.equal(ui.$('#dishLookup').open,false);
 }finally{ui.close();}
 let release;const pending=new Promise(resolve=>release=resolve);const delayed=await mount('?q=happy%20hour%20food',{fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});try{assert.equal(delayed.$(jump).hidden,true);release(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!delayed.$(jump).hidden);assert.match(delayed.$(jump).textContent,/13 dishes/);assert.notEqual(delayed.win.document.activeElement.id,'foodProgramQueryJump');}finally{release(new Response(readFileSync(new URL('data/food.json',root),'utf8')));delayed.close();}
});
test('genuine drink results retain search-result focus alongside separate food scope',async()=>{
 const ui=await mount('?family=Wine');try{
  const f=ui.$('#searchInput');f.value='you pick 2';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(ui.$('#resultCount').textContent,'4 profiles');assert.equal(ui.win.document.activeElement.id,'resultCount');assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/11 dishes/);assert.equal(ui.$('#dishLookup').open,false);
 }finally{ui.close();}
});
