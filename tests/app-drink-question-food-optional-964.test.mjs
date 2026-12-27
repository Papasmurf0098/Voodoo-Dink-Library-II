import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root,until} from './app-fixture.mjs';
const response=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
test('known named drink ingredient answer is not obscured by an irrelevant pending food menu notice',async()=>{
 let release;const task=new Promise(r=>release=r);const ui=await mount('?family=Cocktail&q=What%20is%20in%20Black%20Magic%20Lemonade',{fetch:async path=>path.endsWith('food.json')?task:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$('#drinkQuestionJump').hidden,false);assert.equal(ui.$('#foodProgramQueryStatus').hidden,true);assert.equal(ui.$('#foodProgramQueryRetry').hidden,true);
  ui.click('#drinkQuestionJump');await until(()=>ui.win.document.activeElement.id==='profileIngredients');release(response());await until(()=>ui.$('#foodStatus').hidden);assert.equal(ui.win.document.activeElement.id,'profileIngredients');assert.match(ui.$('#profileIngredients').textContent,/Benchmark Bourbon/);
 }finally{release(response());ui.close();}
});
test('unresolved food ingredient question still shows optional menu status without guessing a drink',async()=>{
 let release;const task=new Promise(r=>release=r);const ui=await mount('?q=What%20is%20in%20Crabcake%20Benedict',{fetch:async path=>path.endsWith('food.json')?task:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$('#drinkQuestionJump').hidden,true);assert.match(ui.$('#foodProgramQueryStatus').textContent,/loading/i);assert.equal(ui.$('#foodProgramQueryStatus').hidden,false);release(response());await until(()=>!ui.$('#foodProgramQueryJump').hidden);assert.equal(ui.$('#foodProgramQueryStatus').hidden,true);}finally{release(response());ui.close();}
});
