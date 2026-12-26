import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes} from '../js/catalog.js';
import {readFileSync} from 'node:fs';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const detail='#dishDetailsStudyStart',price='#dishPriceStudyStart',panel='#studyPanel',answer='#studyAnswer',reveal='[data-action="study-reveal"]',exit='[data-action="study-exit"]';
const key='voodoo:study-session:v1';
const edit=(ui,selector,value,event='change')=>{const e=ui.$(selector);if(typeof value==='boolean')e.checked=value;else e.value=value;e.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
const query=(ui,q)=>edit(ui,'#dishLookupInput',q,'input');
const rounds=ui=>JSON.parse(ui.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
async function open(ui,s,q=''){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));edit(ui,'#dishServiceSelect',s);query(ui,q);}
test('explicit You Pick 2 has 11 source-supported choice detail cards and one separate standard combination price round',async()=>{
 const ui=await mount();try{
  await open(ui,'program:you-pick-2');assert.match(ui.$(detail).textContent,/Study recorded combination choices \(11\)/);assert.match(ui.$(price).textContent,/Study published dish special rates \(1\)/);
  ui.click(detail);const r=rounds(ui)['dish-details:program:you-pick-2'];
  assert.deepEqual([...r.cards,...r.remaining].sort(),searchDishes(food,'','program:you-pick-2').map(d=>d.id).sort());assert.equal(r.cards.length+r.remaining.length,11);
  assert.equal(ui.$('#dishLookupResults').hidden,true);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);assert.equal(ui.$(answer),null);
  ui.click(exit);ui.click(price);assert.equal(ui.$('#studyQuestion').textContent,'You Pick 2 standard combination');
  ui.click(reveal);assert.match(ui.$(answer).textContent,/\$15.99.*standard combination/s);
 }finally{ui.close();}
});
test('four wings and half sandwich choices keep exact stated portions and not ordinary recipe or a price per item',async()=>{
 for(const [q,name,phrase,excluded] of [
  ['Hickory Smoked Chicken Wings','Hickory Smoked Chicken Wings',/Four hickory-smoked chicken wings.*entree choice/s,/8 wings|\$15\.99/],
  ['Blackened Chicken Po’ Boy','Blackened Chicken Po’ Boy',/half po’ boy entree choice; full po’ boy upgrade listed/i,/lettuce|remoulade|\$15\.99/],
  ['Gumbo Ya Ya','Gumbo Ya Ya',/Cup of gumbo.*soup\/salad\/side group; large gumbo upgrade listed/s,/\$15\.99|okra|andouille/],
  ['Smokey Collards','Smokey Collards',/specifically names ham hock.*regular Sides listing only marks pork/s,/\$15\.99/]
 ]){
  const ui=await mount();try{
   await open(ui,'program:you-pick-2',q);assert.match(ui.$(detail).textContent,/\(1\)/);
   ui.click(detail);assert.equal(ui.$('#studyQuestion').textContent,name);ui.click(reveal);
   const t=ui.$(answer).textContent;assert.match(t,phrase);assert.match(t,/no per-item or upgrade price/i);assert.doesNotMatch(t,excluded);
   assert.equal(ui.$(answer+' a').href,'https://voodoobayou.com/menu/');
   ui.click(exit);assert.match(ui.$(detail).textContent,/Resume recorded combination choices/);assert.equal(ui.win.document.activeElement,ui.$(detail));
  }finally{ui.close();}
 }
});
test('combo choice and price checkpoints remain separately exact and hidden for unrelated scopes',async()=>{
 let ui=await mount(),saved;try{
  await open(ui,'program:you-pick-2','Hickory Smoked Chicken Wings');ui.click(price);ui.click(reveal);ui.click(exit);ui.click(detail);ui.click(reveal);
  saved={sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)};
  assert.ok(rounds(ui)['dish-price:program:you-pick-2']);assert.ok(rounds(ui)['dish-details:program:you-pick-2']);
 }finally{ui.close();}
 ui=await mount('',saved);try{
  await until(()=>ui.$('#dishLookup').open&&!ui.$(detail).hidden);
  assert.match(ui.$(detail).textContent,/Resume recorded combination choices/);assert.match(ui.$(price).textContent,/Resume published dish special rates/);
  ui.click(detail);assert.match(ui.$(answer).textContent,/Four hickory-smoked chicken wings/);ui.click(exit);
  edit(ui,'#dishServiceSelect','program:happy-hour');assert.equal(ui.$(detail).hidden,true);
  edit(ui,'#dishServiceSelect','');assert.equal(ui.$(detail).hidden,true);
  edit(ui,'#dishServiceSelect','program:you-pick-2');edit(ui,'#dishRegularOptionsOnly',true);assert.equal(ui.$(detail).hidden,true);
 }finally{ui.close();}
});
test('Brunch Benedict detail reveals separate exact website and dated PDF choice lists with separate sources',async()=>{
 for(const q of ['Crabcake Benedict','Crawfish Benedict','Bacon Benedict']){
  const ui=await mount();try{
   await open(ui,'Brunch',q);assert.match(ui.$(detail).textContent,/\(1\)/);ui.click(detail);assert.match(ui.$(panel).textContent,/Recall the recorded menu components and the separate side-choice lists/);ui.click(reveal);
   const sides=ui.$('#studyAnswer .study-side-choices');assert.ok(sides);
   const t=sides.textContent;
   assert.match(t,/Website Benedict side choices.*breakfast potatoes, cheddar grits, multigrain toast, or watermelon salad/s);
   assert.match(t,/October 9, 2026 PDF Benedict side choices.*breakfast potatoes, multigrain toast, or roasted peach salad/s);
   assert.match(t,/confirm actual service.*Confirm which choices are actually offered/is);
   const links=[...sides.querySelectorAll('a')].map(a=>a.href);
   assert.deepEqual(links,['https://voodoobayou.com/menu/','https://voodoobayou.com/wp-content/uploads/2026/10/VB-Brunch-10.9.26.pdf#page=2']);
   assert.match(ui.$(answer).textContent,/not a complete recipe or allergen statement/);
  }finally{ui.close();}
 }
});
test('regular fries and special Cajun Fries remain separate choice identities',async()=>{
 const ui=await mount();try{
  await open(ui,'program:you-pick-2','Cajun Fries');assert.match(ui.$(detail).textContent,/\(4\)/); // Three sandwich listings also mention the side.
  query(ui,'Cajun Fries (You Pick 2)');assert.match(ui.$('#dishExactMatchToggle').textContent,/Only Cajun Fries \(You Pick 2\) \(1\)/);
  ui.click('#dishExactMatchToggle');assert.match(ui.$(detail).textContent,/\(1\)/);
  ui.click(detail);assert.match(ui.$('#studyQuestion').textContent,/Cajun Fries \(You Pick 2\)/);
  ui.click(reveal);const t=ui.$(answer).textContent;
  assert.match(t,/does not specify waffle shape or establish identity with the regular Cajun Waffle Fries side/);
  assert.match(t,/No per-item or upgrade price/);assert.doesNotMatch(t,/\$\d/);
 }finally{ui.close();}
});
test('changed Benedict side source invalidates only its old detail answer, not the separate price checkpoint',async()=>{
 let ui=await mount(),saved;
 try{
  await open(ui,'Brunch','Crabcake Benedict');ui.click(price);ui.click(reveal);ui.click(exit);ui.click(detail);ui.click(reveal);ui.click(exit);
  saved={sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)};
 }finally{ui.close();}
 const payload=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
 const d=payload.dishes.find(d=>d.id==='crab-benedict');d.serviceEvidence.find(n=>n.label==='October 9, 2026 PDF Benedict side choices').detail+=' Synthetic source correction.';
 ui=await mount('',{...saved,fetch:async path=>new Response(path.endsWith('food.json')?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>ui.$('#dishLookup').open&&!ui.$(detail).hidden);
  assert.match(ui.$(detail).textContent,/Study recorded dish details/);assert.match(ui.$(price).textContent,/Resume published dish prices/);
  assert.match(ui.$('#studyRecoveryNotice').textContent,/dish details.*source changed/i);
  ui.click(detail);assert.equal(ui.$(answer),null);ui.click(reveal);assert.match(ui.$('#studyAnswer .study-side-choices').textContent,/Synthetic source correction/);
 }finally{ui.close();}
});
