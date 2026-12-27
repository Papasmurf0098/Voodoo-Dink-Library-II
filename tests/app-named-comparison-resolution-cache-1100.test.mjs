import test from 'node:test';import assert from 'node:assert/strict';import * as catalog from '../js/catalog.js';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
test('single-scope name resolver memoizes success and failure without retaining old query, drink roster or optional food evidence',()=>{
 assert.equal(typeof catalog.createExactPairProspectCache,'function');const cache=catalog.createExactPairProspectCache(),drinks=[],food=[],newFood=[],newDrinks=[];let count=0;
 const read=(q='Compare finish of X and Y',d=drinks,f=food,missing=false,value=null)=>cache(d,f,missing,q,()=>{count++;return value;});
 for(let i=0;i<400;i++)assert.equal(read(),null);assert.equal(count,1);
 assert.equal(read('Compare X and Y',drinks,food,false,'pair'),'pair');assert.equal(read('Compare X and Y',drinks,food,false,'different'),'pair');assert.equal(count,2);
 assert.equal(read('Compare X and Y',drinks,food,true,'pending'),'pending');assert.equal(read('Compare X and Y',drinks,newFood,false,'food'),'food');assert.equal(read('Compare X and Y',newDrinks,newFood,false,'new roster'),'new roster');assert.equal(read(),null);assert.equal(count,6);
});
test('named comparison cache never makes a pending dish result stale after optional menu recovery, and active membership is still checked separately',async()=>{
 let release,calls=0;const delayed=new Promise(r=>release=r),food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8')),q="How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?";
 const u=await mount('?family=Whiskey&q='+encodeURIComponent(q),{fetch:async path=>path.endsWith('food.json')?(++calls===1?delayed:food()):new Response(readFileSync(new URL(path,root),'utf8'))});try{
  assert.equal(u.$('#drinkQuestionJump').hidden,true);release(new Response('unavailable',{status:503}));await until(()=>!u.$('#foodProgramQueryRetry').hidden);u.click('#foodProgramQueryRetry');await until(()=>!u.$('#drinkQuestionJump').hidden);assert.equal(u.$('#drinkQuestionJump').dataset.dish,'roast-chicken');
  u.click('.family-tab[data-family="Wine"]');assert.equal(u.$('#drinkQuestionJump').hidden,true);assert.match(u.$('#drinkQuestionFilterNotice').textContent,/outside your current drink filters/i);u.click('.family-tab[data-family="Whiskey"]');assert.equal(u.$('#drinkQuestionJump').hidden,false);
 }finally{release(food());u.close();}
});
