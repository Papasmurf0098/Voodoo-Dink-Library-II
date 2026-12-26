import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const toggle='#dishExactMatchToggle',details='#dishDetailsStudyStart',price='#dishPriceStudyStart',panel='#studyPanel',answer='#studyAnswer',reveal='[data-action="study-reveal"]',exit='[data-action="study-exit"]';
const key='voodoo:study-session:v1';
const edit=(ui,selector,value,event='change')=>{const e=ui.$(selector);if(typeof value==='boolean')e.checked=value;else e.value=value;e.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
const query=(ui,q)=>edit(ui,'#dishLookupInput',q,'input');
const rows=ui=>[...ui.win.document.querySelectorAll('#dishLookupResults [data-dish]')].map(e=>e.dataset.dish);
async function open(ui,service,q){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));edit(ui,'#dishServiceSelect',service);query(ui,q);}
test('exact named brunch dish is an explicit optional narrow result, not component search replacement',async()=>{
 const ui=await mount();try{
  await open(ui,'Brunch','Watermelon Salad');const before=rows(ui);assert.equal(before.length,4);
  assert.match(ui.$(toggle).textContent,/Only Watermelon Salad \(1\)/);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'false');
  const url=ui.win.location.href;ui.click(toggle);assert.deepEqual(rows(ui),['watermelon']);assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
  assert.match(ui.$(toggle).textContent,/Show all 4 matching dishes/);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');assert.equal(ui.win.document.activeElement,ui.$(toggle));
  assert.match(ui.$(details).textContent,/\(1\)/);assert.equal(ui.$(price).hidden,true);assert.equal(ui.win.location.href,url);
  ui.click(details);assert.equal(ui.$(toggle).hidden,true);assert.equal(ui.$('#studyQuestion').textContent,'Watermelon Salad');ui.click(reveal);assert.match(ui.$(answer).textContent,/current ingredients are not specified/);
  ui.click(exit);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');ui.click(toggle);assert.deepEqual(rows(ui),before);assert.equal(ui.$('#dishLookupInput').value,'Watermelon Salad');assert.equal(ui.$('#dishServiceSelect').value,'Brunch');
 }finally{ui.close();}
});
test('exact Dessert name scopes both existing study routes without changing published rates or source',async()=>{
 const ui=await mount();try{
  await open(ui,'Dessert','Beignets');assert.deepEqual(rows(ui),['beignets','holy-sunday']);assert.match(ui.$(price).textContent,/\(2\)/);assert.match(ui.$(details).textContent,/\(2\)/);
  const stale=ui.$('#dishLookupResults [data-dish="holy-sunday"]');ui.click(toggle);assert.deepEqual(rows(ui),['beignets']);
  stale.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),null);
  assert.match(ui.$(price).textContent,/\(1\)/);assert.match(ui.$(details).textContent,/\(1\)/);
  ui.click(price);ui.click(reveal);assert.match(ui.$(answer).textContent,/\$12\.99.*Lunch \/ Dinner regular/s);ui.click(exit);
  ui.click(details);ui.click(reveal);assert.match(ui.$(answer).textContent,/Sweet fried pastry/);ui.click(exit);
  assert.match(ui.$(price).textContent,/Resume/);assert.match(ui.$(details).textContent,/Resume/);
  ui.click('#dishLookupResults [data-dish="beignets"]');assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'beignets');
 }finally{ui.close();}
});
test('ordinary partial, sole, options-only and ambiguous scopes cannot silently activate exact mode',async()=>{
 const ui=await mount();try{
  await open(ui,'Lunch','oyster');assert.ok(rows(ui).length>1);assert.equal(ui.$(toggle).hidden,true);
  ui.$(toggle).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.ok(rows(ui).length>1);
  query(ui,'Midnight Fortune');assert.equal(rows(ui).length,1);assert.equal(ui.$(toggle).hidden,true);
  query(ui,'Beignets');assert.equal(ui.$(toggle).hidden,false);ui.click(toggle);assert.deepEqual(rows(ui),['beignets']);
  query(ui,'oyster');assert.equal(ui.$(toggle).hidden,true);assert.ok(rows(ui).length>1);
  edit(ui,'#dishRegularOptionsOnly',true);query(ui,'shrimp');assert.equal(ui.$(toggle).hidden,true);assert.equal(rows(ui).length,6);
 }finally{ui.close();}
});
test('exact name remains constrained when service excludes it and returns on explicit service recovery',async()=>{
 const ui=await mount();try{
  await open(ui,'Brunch','Watermelon Salad');ui.click(toggle);
  edit(ui,'#dishServiceSelect','Dinner');assert.deepEqual(rows(ui),[]);assert.equal(ui.$(details).hidden,true);
  assert.match(ui.$(toggle).textContent,/Show all/i);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');
  edit(ui,'#dishServiceSelect','Brunch');assert.deepEqual(rows(ui),['watermelon']);
  ui.click(toggle);assert.equal(rows(ui).length,4);
 }finally{ui.close();}
});
test('exact local name and one-card revealed round survive same-tab reload; mismatched saved identity rejected',async()=>{
 let ui=await mount(),saved;
 try{
  await open(ui,'Dessert','Beignets');ui.click(toggle);ui.click(price);ui.click(reveal);
  saved={sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)};
  assert.equal(saved.initialHistory.voodoo.dishLookup.exactId,'beignets');
 }finally{ui.close();}
 ui=await mount('',saved);try{
  await until(()=>ui.$('#dishLookup').open&&!ui.$(price).hidden);assert.deepEqual(rows(ui),['beignets']);
  assert.match(ui.$(price).textContent,/Resume/);ui.click(price);assert.match(ui.$(answer).textContent,/\$12\.99/);
 }finally{ui.close();}
 const forged=structuredClone(saved);forged.initialHistory.voodoo.dishLookup.exactId='holy-sunday';
 ui=await mount('',forged);try{
  await until(()=>ui.$('#dishLookup').open&&!ui.$(price).hidden);
  assert.deepEqual(rows(ui),['beignets','holy-sunday']);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'false');assert.match(ui.$(price).textContent,/Study published dish prices \(2\)/);
 }finally{ui.close();}
});
test('pending global drink query cannot activate a stale exact-name control; matching-only zero retains explicit scope',async()=>{
 const ui=await mount();try{
  await open(ui,'Dessert','Beignets');assert.equal(ui.$(toggle).hidden,false);
  edit(ui,'#searchInput','not-a-drink-zz','input');
  assert.equal(ui.$(toggle).hidden,true);
  ui.$(toggle).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));
  await until(()=>ui.$(toggle).hidden===false);
  assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'false');assert.deepEqual(rows(ui),['beignets','holy-sunday']);
  ui.click(toggle);edit(ui,'#dishMatchesOnly',true);assert.deepEqual(rows(ui),[]);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');
  assert.match(ui.$('#dishLookupEmptyMessage').textContent,/selected exact dish/);
  edit(ui,'#dishMatchesOnly',false);assert.deepEqual(rows(ui),['beignets']);ui.click(toggle);assert.deepEqual(rows(ui),['beignets','holy-sunday']);
 }finally{ui.close();}
});
test('delayed optional food data restores the exact local name only after verified menu arrives',async()=>{
 let ui=await mount(),snap;
 try{
  await open(ui,'Dessert','Beignets');ui.click(toggle);snap=structuredClone(ui.win.history.state);
  assert.equal(snap.voodoo.dishLookup.exactId,'beignets');
 }finally{ui.close();}
 let finish;const delayed=new Promise(resolve=>{finish=resolve});
 ui=await mount('',{initialHistory:snap,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$('#dishLookup').hidden,true);assert.equal(ui.$(toggle).hidden,true);
  ui.$(toggle).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$('#dishLookup').hidden&&!ui.$(toggle).hidden);
  assert.deepEqual(rows(ui),['beignets']);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');
  assert.match(ui.$(price).textContent,/\(1\)/);
 }finally{ui.close();}
});
test('a named special program cannot become a single-dish filter merely because it is also a stored dish alias',async()=>{
 const ui=await mount();try{
  await open(ui,'program:prime-rib-thursday','Prime Rib Thursday');
  assert.equal(rows(ui).length,2);assert.equal(ui.$(toggle).hidden,true);
  assert.match(ui.$(price).textContent,/\(2\)/);
 }finally{ui.close();}
});
