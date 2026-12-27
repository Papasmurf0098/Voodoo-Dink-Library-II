import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const notice='#foodProgramQueryStatus',jump='#foodProgramQueryJump',retry='#foodProgramQueryRetry';
const food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
test('exact food query makes pending and unavailable optional menu distinct from zero drink matches, without inventing dish count',async()=>{
 let release,calls=0;const delayed=new Promise(resolve=>release=resolve);
 const ui=await mount('?family=RTD&q=you%20pick%202',{fetch:async path=>path.endsWith('food.json')?(++calls===1?delayed:food()):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$(notice).hidden,false);assert.match(ui.$(notice).textContent,/loading/i);assert.equal(ui.$(retry).hidden,true);assert.equal(ui.$(jump).hidden,true);
  release(new Response('unavailable',{status:503}));await until(()=>!ui.$(retry).hidden);assert.match(ui.$(notice).textContent,/unavailable/i);assert.equal(ui.$(jump).hidden,true);
  ui.$(retry).focus();ui.click(retry);await until(()=>!ui.$(jump).hidden);assert.match(ui.$(jump).textContent,/11 dishes/);assert.equal(ui.$(notice).hidden,true);assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');assert.equal(ui.$('#dishLookup').open,false);assert.equal(ui.$('#searchInput').value,'you pick 2');
 }finally{release(food());ui.close();}
});
test('normal or private search never borrows exact unavailable food notice; late success never steals unrelated focus',async()=>{
 let release;const delayed=new Promise(resolve=>release=resolve);
 const ui=await mount('?family=Wine&q=you%20pick%202',{fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$('#resultCount').textContent,'4 profiles');assert.equal(ui.$(notice).hidden,false);const f=ui.$('#searchInput');f.focus();f.value='Cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(notice).hidden,true);release(food());await until(()=>!ui.$('#dishLookup').hidden);assert.equal(ui.win.document.activeElement.id,'searchInput');assert.equal(ui.$(jump).hidden,true);assert.equal(ui.$(notice).hidden,true);}finally{release(food());ui.close();}
});
test('private collection with exact words does not imply food scope even when optional data is absent',async()=>{
 const ui=await mount('?scope=favorites&q=you%20pick%202',{fetch:async path=>path.endsWith('food.json')?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$(notice).hidden,true);assert.equal(ui.$(retry).hidden,true);assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}
});
test('failed explicit retry returns focus to the same retry and never changes drink filters',async()=>{
 const ui=await mount('?family=RTD&q=you%20pick%202',{fetch:async path=>path.endsWith('food.json')?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{await until(()=>!ui.$(retry).hidden);const route=ui.win.location.href;ui.$(retry).focus();ui.click(retry);await until(()=>!ui.$(retry).hidden);assert.equal(ui.win.document.activeElement.id,'foodProgramQueryRetry');assert.equal(ui.win.location.href,route);assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}
});
