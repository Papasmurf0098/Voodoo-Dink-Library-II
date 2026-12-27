import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {isVenueDayFoodQuery,isVenueDayBeverageQuery,searchDishes} from '../js/catalog.js';
import {validateFood} from '../js/data.js';
import {readFileSync} from 'node:fs';
const jump='#foodProgramQueryJump',food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
test('explicit today food questions do not create drink or generic specials intent',()=>{
 for(const words of ["What are today's food specials?","Today's food specials","Show me today's dish specials"])assert.equal(isVenueDayFoodQuery(words),true);
 for(const words of ["Today's specials","What are today's drinks specials?","Today's drink specials","Are today's food specials available?","today's menu","When is the food special"])assert.equal(isVenueDayFoodQuery(words),false);
 assert.equal(isVenueDayBeverageQuery("What are today's food specials?"),false);
});
test('global today food action shows recorded weekday scope and separately named brunch references; stale date refresh never changes drink selection',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const Real=ui.win.Date;let now='2026-12-27T16:00:00Z';ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};
  const words="What are today's food specials?";const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  const count=searchDishes(food,'','Brunch').length;assert.match(ui.$(jump).textContent,new RegExp('Recorded Sunday.*Brunch menu.*'+count+' dishes.*5 standalone brunch references.*confirm current service','i'));assert.equal(ui.$('#venueDayQueryJump').hidden,true);
  const origin=ui.win.location.href;now='2026-12-28T05:05:00Z';ui.click(jump);assert.equal(ui.$('#dishLookup').open,false);assert.match(ui.$(jump).textContent,/Recorded Monday.*You Pick 2.*11 dishes/i);
  ui.click(jump);assert.equal(ui.$('#dishServiceSelect').value,'program:you-pick-2');assert.match(ui.$('#dishLookupCount').textContent,/11 dishes/);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,origin);assert.equal(ui.$('#searchInput').value,words);assert.equal(ui.$('#foodProgramQueryReturn').hidden,false);ui.click('#foodProgramQueryReturn');assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{ui.close();}
});
test('today food query stays honest while optional menu loads or private collection is selected',async()=>{
 let release;const pending=new Promise(resolve=>release=resolve);const response=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));const ui=await mount('?q=Today%27s%20food%20specials',{fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$(jump).hidden,true);assert.equal(ui.$('#foodProgramQueryStatus').hidden,false);assert.match(ui.$('#foodProgramQueryStatus').textContent,/loading/i);ui.$('#searchInput').focus();release(response());await until(()=>!ui.$(jump).hidden);assert.equal(ui.win.document.activeElement.id,'searchInput');assert.match(ui.$(jump).textContent,/Recorded .*confirm current service/);}finally{release(response());ui.close();}
 const privateUI=await mount('?scope=favorites&q=Today%27s%20food%20specials');try{assert.equal(privateUI.$(jump).hidden,true);}finally{privateUI.close();}
});
