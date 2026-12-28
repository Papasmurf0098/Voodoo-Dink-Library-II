import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const jump='#foodProgramQueryJump',panel='#dishNamedPriceReference';
const q1='Compare portion sizes of Chicken and Biscuit and Two-piece Fried Chicken (You Pick 2)',q2='Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk',q3='Compare portion sizes of Filet and Cajun Ribeye';
test('exact portion comparison distinguishes regular and special records even when the named dish ID is the same',async()=>{
 for(const [q,first,second] of [[q1,/Chicken and Biscuit.*4 pieces.*regular/is,/Two-piece Fried Chicken.*2 pieces.*You Pick 2.*entree choice/is],[q2,/Cajun Tomahawk.*38 oz.*regular/is,/Thursday.*Tomahawk.*cut size.*not restated/is],[q3,/Filet.*8 oz.*regular/is,/Cajun Ribeye.*16 oz bone-in.*regular/is]]){
  const u=await mount('?dish=raw-oysters&family=Wine&q='+encodeURIComponent(q));try{
   await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Recorded portion comparison/i);const before=u.win.location.href;
   u.click(jump);const p=u.$(panel);assert.equal(p.hidden,false);assert.equal(u.win.document.activeElement,p);
   const regions=p.querySelectorAll('section');assert.equal(regions.length,2);assert.match(regions[0].textContent,first,q);assert.match(regions[1].textContent,second,q);
   assert.doesNotMatch(p.textContent,/\$\d|per ounce|per piece|better value/i);assert.match(p.textContent,/not a comparison of actual served|not.*serving equivalence/i);
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,before);u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$(jump));
  }finally{u.close();}
 }
});
test('partial, same-scope duplicate, unresolved ambiguous special aliases and drink names do not fabricate a portion comparison',async()=>{
 for(const q of ['Compare portion sizes of Cajun and Filet','Compare portion sizes of Filet and Filet','Compare portion sizes of Prime Rib Thursday and Filet','Compare portion sizes of Bellini and Filet']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true,q);}finally{u.close();}
 }
});
test('the exact pair reader restores after optional menu retry and same-tab reload without selecting either dish',async()=>{
 const route='?dish=raw-oysters&family=Wine&q='+encodeURIComponent(q2);let calls=0,saved;
 let u=await mount(route,{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});try{
  await until(()=>!u.$('#foodStatus').hidden&&!u.$('[data-action="retry-food"]').disabled);assert.equal(u.$(jump).hidden,true);u.click('[data-action="retry-food"]');await until(()=>!u.$(jump).hidden);u.click(jump);assert.match(u.$(panel).textContent,/38 oz.*cut size.*not restated/is);saved=structuredClone(u.win.history.state);
 }finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{assert.equal(u.$(panel).hidden,false);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.match(u.$(panel).textContent,/38 oz.*cut size.*not restated/is);}finally{u.close();}
});
