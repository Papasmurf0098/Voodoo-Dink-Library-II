import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
const key='voodoo:study-session:v1',details='#dishDetailsStudyStart',price='#dishPriceStudyStart';
function edit(u,selector,value,event='change'){const e=u.$(selector);e.value=value;e.dispatchEvent(new u.win.Event(event,{bubbles:true}));}
async function open(u,q){
 if(!u.$('#dishLookup').open){u.click('#dishLookup summary');await until(()=>u.$('#dishLookup').open&&!u.$('#dishLookupResults').hidden);}
 edit(u,'#dishServiceSelect','Brunch');edit(u,'#dishLookupInput',q,'input');
}
test('Brunch portion recall retains independently dated base serving, optional add-on distinction, and separate price and detail checkpoints',async()=>{
 let saved,u=await mount('?family=Wine&dish=raw-oysters');try{
  await open(u,'Avocado Toast');const route=u.win.location.href;
  u.click(price);assert.equal(u.$('#studyAnswer'),null);assert.doesNotMatch(u.$('#studyPanel').textContent,/2 poached eggs|\$20/);u.click('[data-action="study-reveal"]');
  assert.match(u.$('#studyAnswer').textContent,/\$20.*Brunch regular.*Optional 2 bacon pieces \+\$3, not included in base.*Listed regular portion: 2 poached eggs.*2026-12-28.*2026-12-26/is);
  u.click('[data-action="study-exit"]');assert.equal(u.win.document.activeElement,u.$(price));
  u.click(details);assert.equal(u.$('#studyAnswer'),null);u.click('[data-action="study-reveal"]');
  assert.match(u.$('#studyAnswer').textContent,/Listed regular portion: 2 poached eggs.*2026-12-28.*2026-12-25/is);assert.doesNotMatch(u.$('#studyAnswer').textContent,/\$20|\$3/);
  saved={sessionStorage:{[key]:u.win.sessionStorage.getItem(key)},initialHistory:structuredClone(u.win.history.state)};assert.doesNotMatch(saved.sessionStorage[key],/2 poached eggs|\$20|\$3/);assert.equal(u.win.location.href,route);
 }finally{u.close();}
 u=await mount('?family=Wine&dish=raw-oysters',saved);try{
  await until(()=>u.$('#dishLookup').open&&!u.$(details).hidden);assert.match(u.$(details).textContent,/Resume/);
  u.click(details);assert.match(u.$('#studyAnswer').textContent,/2 poached eggs/);u.click('[data-action="study-exit"]');u.click(price);assert.match(u.$('#studyAnswer').textContent,/\$20.*2 poached eggs/is);
 }finally{u.close();}
});
test('independently newer Brunch serving survives held old price; newer-than-serving note suppresses both price and count',async()=>{
 for(const [day,valid] of [['2026-12-27',true],['2026-12-29',false]]){
  const u=await mount('?dish=avocado-toast',{fetch:async path=>{
   if(!path.endsWith('food.json'))return new Response(readFileSync(new URL(path,root),'utf8'));const food=JSON.parse(readFileSync(new URL(path,root),'utf8'));food.dishes.find(d=>d.id==='avocado-toast').checkedAt=day;return new Response(JSON.stringify(food));
  }});try{
   const selected=u.$('#selectedDish');assert.match(selected.textContent,/Regular menu price needs recheck/i);assert.doesNotMatch(selected.textContent,/\$20|\$3/);
   if(valid)assert.match(selected.textContent,/2 poached eggs.*2026-12-28/is);else assert.doesNotMatch(selected.textContent,/2 poached eggs/);
   await open(u,'Avocado Toast');const card=u.$('#dishLookupResults [data-dish="avocado-toast"]');
   if(valid)assert.match(card.textContent,/Price needs recheck.*2 poached eggs/is);else assert.doesNotMatch(card.textContent,/2 poached eggs/);
  }finally{u.close();}
 }
});
test('unscoped dish lookup shows an independently dated Brunch base portion without suggesting Lunch or Dinner',async()=>{
 const u=await mount('?dish=raw-oysters&family=Wine');try{
  await open(u,'Avocado Toast');edit(u,'#dishServiceSelect','');
  const row=u.$('#dishLookupResults [data-dish="avocado-toast"]');
  const serving=row.querySelector('.dish-regular-serving');assert.ok(serving);
  assert.match(serving.textContent,/Listed regular Brunch.*2 poached eggs.*checked 2026-12-28/is);
  assert.doesNotMatch(serving.textContent,/Lunch|Dinner|bacon/);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');
 }finally{u.close();}
});
