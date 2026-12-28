import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const details='#dishDetailsStudyStart',price='#dishPriceStudyStart',panel='#studyPanel',answer='#studyAnswer',reveal='[data-action="study-reveal"]',exit='[data-action="study-exit"]';
const key='voodoo:study-session:v1';
const edit=(u,selector,value,event='change')=>{const e=u.$(selector);e.value=value;e.dispatchEvent(new u.win.Event(event,{bubbles:true}));};
async function open(u,service,q){if(!u.$('#dishLookup').open){u.click('#dishLookup summary');await until(()=>u.$('#dishLookup').open&&!u.$('#dishLookupResults').hidden);}edit(u,'#dishServiceSelect',service);edit(u,'#dishLookupInput',q,'input');}
test('regular price and dish details recall reveal separately dated portion without showing answer before Reveal or changing the price scope',async()=>{
 let u=await mount('?family=Wine&dish=raw-oysters'),saved;
 try{
  await open(u,'Dinner','Cajun Ribeye');const route=u.win.location.href;
  u.click(price);assert.equal(u.$(answer),null);assert.doesNotMatch(u.$(panel).textContent,/16 oz|64\.99/);u.click(reveal);
  assert.match(u.$(answer).textContent,/\$64\.99.*Listed regular portion: 16 oz bone-in.*2026-12-28.*2026-12-26/is);
  u.click(exit);assert.equal(u.win.document.activeElement,u.$(price));
  u.click(details);assert.equal(u.$(answer),null);assert.doesNotMatch(u.$(panel).textContent,/16 oz/);u.click(reveal);
  assert.match(u.$(answer).textContent,/Bone-in beef.*Listed regular portion: 16 oz bone-in.*2026-12-28.*2026-12-25/is);
  assert.doesNotMatch(u.$(answer).textContent,/\$64\.99/);
  saved={sessionStorage:{[key]:u.win.sessionStorage.getItem(key)},initialHistory:structuredClone(u.win.history.state)};
  assert.doesNotMatch(saved.sessionStorage[key],/16 oz|64\.99/);assert.equal(u.win.location.href,route);
 }finally{u.close();}
 u=await mount('?family=Wine&dish=raw-oysters',saved);try{
  await until(()=>u.$('#dishLookup').open&&!u.$(details).hidden);assert.match(u.$(details).textContent,/Resume/);
  u.click(details);assert.match(u.$(answer).textContent,/16 oz bone-in/);u.click(exit);u.click(price);assert.match(u.$(answer).textContent,/\$64\.99.*16 oz bone-in/is);
 }finally{u.close();}
});
test('Thursday tomahawk practice does not borrow the 38 oz regular portion or prices; separate combination details stay two pieces',async()=>{
 const u=await mount();try{
  await open(u,'program:prime-rib-thursday','Cajun Tomahawk');u.click(price);u.click(reveal);
  assert.match(u.$(answer).textContent,/\$99.*Cut size and accompaniments not restated/is);assert.doesNotMatch(u.$(answer).textContent,/38 oz|125\.99|149\.99/);u.click(exit);
  await open(u,'program:you-pick-2','Two-piece Fried Chicken (You Pick 2)');u.click(details);u.click(reveal);
  assert.match(u.$(answer).textContent,/two-piece/i);assert.doesNotMatch(u.$(answer).textContent,/4 pieces|19\.99|24\.99/);
 }finally{u.close();}
});
