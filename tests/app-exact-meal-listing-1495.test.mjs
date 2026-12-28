import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
const cases=[
 ['Is Avocado Toast on the brunch menu?','Brunch',/Avocado Toast.*recorded Brunch listing.*2026-12-25/i],
 ['Is Raw Oysters listed at dinner?','Dinner',/Raw Oysters.*recorded Dinner listing.*2026-12-24/i],
 ['Is Filet available at brunch?','Brunch',/Filet.*No recorded ordinary Brunch listing.*Lunch \/ Dinner/i],
 ['Is Two-piece Fried Chicken (You Pick 2) available at lunch?','Lunch',/Two-piece Fried Chicken.*No recorded ordinary Lunch listing.*Monday.*Friday special/i]
];
test('named ordinary meal listing questions use exact dated service evidence, never stock or a different meal claim',async()=>{
 for(const [q,meal,expected] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));
  try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);
   const button=u.$('#foodProgramQueryJump');assert.match(button.textContent,expected,q);assert.match(button.textContent,/confirm current service/i);
   assert.equal(button.dataset.service,meal);
   const route=u.win.location.href;u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');
   assert.equal(p.hidden,false);assert.match(p.textContent,expected);assert.match(p.textContent,/not.*stock/i);
   assert.ok(p.querySelector('a[href="https://voodoobayou.com/menu/"]'));
   assert.equal(u.$('#dishServiceSelect').value,meal);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,route);
   assert.equal(u.win.document.activeElement,p);u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,button);
  }finally{u.close();}
 }
});
test('partial food name and historical dish do not produce false positive meal listings',async()=>{
 for(const q of ['Is Fil on the brunch menu?','Is Stuffed Mac & Cheese on the dinner menu?','Is Avocado Toast in stock?']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$('#foodProgramQueryJump').hidden,true,q);}finally{u.close();}
 }
});

test('meal listing waits for optional menu data; exact negative gap restores after reload and does not select the dish',async()=>{
 const route='?family=Wine&dish=raw-oysters&q='+encodeURIComponent(cases[2][0]);let calls=0,saved;
 let u=await mount(route,{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>u.$('[data-action="retry-food"]')&&!u.$('[data-action="retry-food"]').disabled);assert.equal(u.$('#foodProgramQueryJump').hidden,true);
  u.click('[data-action="retry-food"]');await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.equal(u.$('#dishLookup').open,false);
  assert.match(u.$('#foodProgramQueryJump').textContent,/No recorded ordinary Brunch listing.*Lunch \/ Dinner/is);
  u.click('#foodProgramQueryJump');saved=structuredClone(u.win.history.state);
 }finally{u.close();}
 u=await mount(route,{initialHistory:saved});
 try{
  await until(()=>!u.$('#dishNamedPriceReference').hidden);
  assert.equal(u.$('#dishServiceSelect').value,'Brunch');assert.equal(u.$('#dishSelect').value,'raw-oysters');
  assert.match(u.$('#dishNamedPriceReference').textContent,/No recorded ordinary Brunch listing.*Lunch \/ Dinner/is);
  u.click('#searchQuestionHelp summary');assert.match(u.$('#searchQuestionHelp .search-question-group').textContent,/Is Avocado Toast on the brunch menu\?.*dated meal listing, not confirmed current stock/is);
 }finally{u.close();}
});

test('without a pending pairing dish, the direct meal question offers the existing exact menu retry',async()=>{
 let calls=0;const u=await mount('?q='+encodeURIComponent(cases[0][0]),{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>!u.$('#foodProgramQueryRetry').hidden);assert.equal(u.$('#foodProgramQueryJump').hidden,true);
  u.click('#foodProgramQueryRetry');await until(()=>!u.$('#foodProgramQueryJump').hidden);
  assert.match(u.$('#foodProgramQueryJump').textContent,/Avocado Toast.*recorded Brunch listing/);assert.equal(u.$('#dishLookup').open,false);
 }finally{u.close();}
});
