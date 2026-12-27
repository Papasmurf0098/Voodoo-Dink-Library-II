import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const notice='#drinkQuestionFilterNotice',jump='#drinkQuestionJump';
const route=(q)=>'?family=Wine&q='+encodeURIComponent(q);
test('recognized exact cross-family comparison explains only the excluded named drink without opening or changing filters',async()=>{
 const u=await mount(route('Meiomi Pinot Noir vs Black Magic Lemonade'));try{
 assert.equal(u.$(jump).hidden,true);assert.equal(u.$(notice).hidden,false);assert.match(u.$(notice).textContent,/Black Magic Lemonade.*outside.*filter/i);assert.doesNotMatch(u.$(notice).textContent,/Meiomi Pinot Noir/);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
 const filter=u.$('[data-filter="family"]');assert.ok(filter);u.click('[data-filter="family"]');await until(()=>!u.$(jump).hidden);assert.equal(u.$(notice).hidden,true);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 }finally{u.close();}
});
test('exact excluded single drink notice clears immediately on unsubmitted edits; private and malformed phrases never identify excluded drinks',async()=>{
 const u=await mount(route('How strong is Monkey Shoulder?'));try{assert.equal(u.$(notice).hidden,false);assert.match(u.$(notice).textContent,/Monkey Shoulder.*outside.*filter/i);const input=u.$('#searchInput');input.value='How strong is Monkey';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(notice).hidden,true);}finally{u.close();}
 for(const r of [route('How strong is Monkey'),'?scope=favorites&q='+encodeURIComponent('How strong is Monkey Shoulder?')]){const x=await mount(r);try{assert.equal(x.$(notice).hidden,true);assert.equal(x.$(jump).hidden,true);}finally{x.close();}}
});
test('recognized filtered drink price does not imply a food loading failure',async()=>{
 const {readFileSync}=await import('node:fs');const {root}=await import('./app-fixture.mjs');let release;const task=new Promise(r=>release=r);
 const u=await mount(route('How much is Bourbon Peach Tea?'),{fetch:async path=>path.endsWith('food.json')?task:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(u.$(notice).hidden,false);assert.equal(u.$('#foodProgramQueryStatus').hidden,true);}finally{release(new Response(readFileSync(new URL('data/food.json',root),'utf8')));u.close();}
});
