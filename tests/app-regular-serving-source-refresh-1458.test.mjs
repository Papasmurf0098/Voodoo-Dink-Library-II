import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const fetchWith=date=>async path=>{if(!path.endsWith('food.json'))return new Response(readFileSync(new URL(path,root),'utf8'));const food=JSON.parse(readFileSync(new URL(path,root),'utf8'));food.dishes.find(d=>d.id==='ribeye').checkedAt=date;return new Response(JSON.stringify(food));};
const edit=(u,selector,value,event='change')=>{const n=u.$(selector);n.value=value;n.dispatchEvent(new u.win.Event(event,{bubbles:true}));};
test('a newer listing invalidates the old regular price but not independently newer reviewed serving; selected profile and meal lookup retain only valid scope',async()=>{
 const u=await mount('?dish=ribeye',{fetch:fetchWith('2026-12-27')});try{
  const selected=u.$('#selectedDish');assert.match(selected.textContent,/Regular menu price needs recheck/i);
  assert.match(selected.textContent,/Listed regular portion.*16 oz bone-in.*2026-12-28/is);
  assert.doesNotMatch(selected.textContent,/\$54\.99|\$64\.99/);assert.ok(selected.querySelector('.dish-regular-serving-source a[href="https://voodoobayou.com/menu/"]'));
  u.click('#dishLookup summary');edit(u,'#dishLookupInput','Cajun Ribeye','input');edit(u,'#dishServiceSelect','Dinner');
  const card=u.$('#dishLookupResults [data-dish="ribeye"]');assert.match(card.textContent,/Price needs recheck.*16 oz bone-in/is);assert.doesNotMatch(card.textContent,/\$64\.99/);
 }finally{u.close();}
});
test('a source newer than the serving audit invalidates both; no stale portion in ordinary or selected profile',async()=>{
 const u=await mount('?dish=ribeye',{fetch:fetchWith('2026-12-29')});try{
  assert.match(u.$('#selectedDish').textContent,/Regular menu price needs recheck/);assert.doesNotMatch(u.$('#selectedDish').textContent,/16 oz bone-in|\$64\.99/);
  u.click('#dishLookup summary');edit(u,'#dishLookupInput','Cajun Ribeye','input');edit(u,'#dishServiceSelect','Dinner');
  assert.doesNotMatch(u.$('#dishLookupResults [data-dish="ribeye"]').textContent,/16 oz bone-in|\$64\.99/);
 }finally{u.close();}
});
test('named price question with a held price makes the recheck clear before independently valid portion',async()=>{
 const u=await mount('?q='+encodeURIComponent('How much is Cajun Ribeye?'),{fetch:fetchWith('2026-12-27')});try{
  const jump=u.$('#foodProgramQueryJump');assert.match(jump.textContent,/No recorded regular price/i);u.click('#foodProgramQueryJump');
  const reader=u.$('#dishNamedPriceReference');assert.match(reader.textContent,/Regular menu price needs recheck.*16 oz bone-in.*2026-12-28/is);
  assert.doesNotMatch(reader.textContent,/\$54\.99|\$64\.99/);
 }finally{u.close();}
});
