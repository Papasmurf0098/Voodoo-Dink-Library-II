import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const edit=(ui,selector,value,event='change')=>{const e=ui.$(selector);if(typeof value==='boolean')e.checked=value;else e.value=value;e.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
const query=(ui,q)=>edit(ui,'#dishLookupInput',q,'input');
async function open(ui,s='program:you-pick-2',q=''){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));edit(ui,'#dishServiceSelect',s);query(ui,q);}
const rows=ui=>[...ui.$('#dishLookupResults').children];
const get=(ui,id)=>ui.$(`#dishLookupResults [data-dish="${id}"]`);
const sides=['caesar','cajun-fries-lunch-special','gumbo','pear','red-beans-rice','smokey-collards'];
const entrees=['blackened-chicken-po-boy','fried-oyster-po-boy','wings','shrimp-po-boy','fried-chicken-lunch-special'];
test('explicit You Pick 2 presents all eleven exact choice rows, group labels and single separate combo-level price scope',async()=>{
 const ui=await mount();try{
  await open(ui);assert.match(ui.$('#dishLookupCount').textContent,/11 dishes · Showing 11/);
  assert.equal(ui.$('[data-action="dish-lookup-more"]').hidden,true);
  assert.deepEqual(rows(ui).filter(r=>r.dataset.comboGroup==='side').map(r=>r.dataset.dish),sides);
  assert.deepEqual(rows(ui).filter(r=>r.dataset.comboGroup==='entree').map(r=>r.dataset.dish),entrees);
  assert.ok(rows(ui).slice(0,6).every(r=>r.dataset.comboGroup==='side'));
  assert.match(ui.$('#dishProgramPriceScope').textContent,/\$15\.99/);assert.ok(rows(ui).every(r=>!r.textContent.includes('$15.99')));
  assert.match(ui.$('#dishPriceStudyStart').textContent,/\(1\)/);assert.match(ui.$('#dishDetailsStudyStart').textContent,/\(11\)/);
 }finally{ui.close();}
});
test('combination rows show exact portion and scoped source rather than ordinary components, search remains broad until explicit exact action',async()=>{
 const ui=await mount();try{
  await open(ui);let wings=get(ui,'wings');assert.match(wings.textContent,/Entree choice.*Four hickory-smoked chicken wings/is);assert.doesNotMatch(wings.textContent,/Blue Cheese|Buffalo Sauce|Celery|8 wings/i);
  let po=get(ui,'blackened-chicken-po-boy');assert.match(po.textContent,/half po’ boy entree choice.*full po’ boy upgrade/i);assert.doesNotMatch(po.textContent,/Shredded Lettuce|Tomatoes|NOLA Remoulade|Cajun Waffle Fries/i);
  assert.match(get(ui,'smokey-collards').textContent,/Soup, salad or side choice.*ham hock/is);
  assert.match(get(ui,'fried-chicken-lunch-special').textContent,/wing and thigh.*drum and breast.*breast and wing.*thigh and drum/is);
  query(ui,'Cajun Fries');assert.equal(rows(ui).length,4);assert.ok(rows(ui).slice(1).every(r=>r.dataset.comboGroup==='entree'));
  query(ui,'Cajun Fries (You Pick 2)');ui.click('#dishExactMatchToggle');assert.equal(rows(ui).length,1);assert.equal(rows(ui)[0].dataset.dish,'cajun-fries-lunch-special');
  edit(ui,'#dishServiceSelect','Lunch');assert.equal(rows(ui).length,0);ui.click('#dishExactMatchToggle');query(ui,'Hickory Smoked Chicken Wings');assert.match(rows(ui)[0].textContent,/Blue Cheese|Buffalo Sauce/i);assert.equal(rows(ui)[0].dataset.comboGroup,undefined);
 }finally{ui.close();}
});
test('special-only two-piece chicken recall includes exact recorded cuts, no ordinary components or price',async()=>{
 const ui=await mount();try{await open(ui,'program:you-pick-2','Two-piece Fried Chicken');ui.click('#dishDetailsStudyStart');ui.click('[data-action="study-reveal"]');const a=ui.$('#studyAnswer').textContent;assert.match(a,/wing and thigh.*drum and breast.*breast and wing.*thigh and drum/is);assert.match(a,/no biscuit, sauce or side specified/i);assert.doesNotMatch(a,/\$15\.99|4-piece/i);}finally{ui.close();}
});
test('changed group evidence and source guard suppress the old role without borrowing an ordinary recipe',async()=>{
 const payload=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
 const wings=payload.dishes.find(d=>d.id==='wings');const notes=wings.serviceEvidence.find(n=>n.label==='You Pick 2 lunch special');notes.checkedAt='2026-12-27';notes.detail='Synthetic source update; group not specified.';
 const pear=payload.dishes.find(d=>d.id==='pear');pear.serviceEvidence.find(n=>n.label==='You Pick 2 lunch special').sourceUrl='https://voodoobayou.com/synthetic-other-menu/';
 const ui=await mount('',{fetch:async path=>new Response(path.endsWith('food.json')?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'))});try{
  await open(ui,'program:you-pick-2','Hickory Smoked Chicken Wings');assert.equal(get(ui,'wings').dataset.comboGroup,undefined);assert.match(get(ui,'wings').textContent,/Synthetic source update/);assert.doesNotMatch(get(ui,'wings').textContent,/Blue cheese|Buffalo sauce/i);
  query(ui,'Pear & Pecan Salad');assert.equal(get(ui,'pear').dataset.comboGroup,undefined);assert.match(get(ui,'pear').textContent,/Exact combination choice details unavailable/);assert.doesNotMatch(get(ui,'pear').textContent,/Balsamic|Candied Pecan/i);assert.equal(ui.$('#dishDetailsStudyStart').hidden,true);
 }finally{ui.close();}
});
test('typed program lookup uses exact choice evidence without enabling explicit service practice',async()=>{
 const ui=await mount();try{await open(ui,'','You Pick 2');assert.match(ui.$('#dishLookupCount').textContent,/11 dishes · Showing 8/);assert.match(get(ui,'wings').textContent,/Four hickory-smoked chicken wings/);assert.doesNotMatch(get(ui,'wings').textContent,/Buffalo sauce/i);assert.equal(ui.$('#dishDetailsStudyStart').hidden,true);assert.equal(ui.$('#dishPriceStudyStart').hidden,true);query(ui,'Lunch Special');assert.match(get(ui,'wings').textContent,/Four hickory-smoked chicken wings/);assert.doesNotMatch(get(ui,'wings').textContent,/Buffalo sauce/i);assert.match(get(ui,'wings').textContent,/Monday–Friday from open–3 PM/);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);}finally{ui.close();}
});
test('809 combo detail checkpoint resets for newly exposed exact cuts, while the exact standard price resumes',async()=>{
 const q='Two-piece Fried Chicken';const key='voodoo:study-session:v1';let ui=await mount(),saved;
 try{await open(ui,'program:you-pick-2',q);ui.click('#dishPriceStudyStart');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');ui.click('#dishDetailsStudyStart');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');
  const state=JSON.parse(ui.win.sessionStorage.getItem(key));const dish=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes.find(d=>d.id==='fried-chicken-lunch-special');const note=dish.serviceEvidence[0];const sig=JSON.stringify(['dish-details','program:you-pick-2',[[dish.id,dish.name,{kind:'combination',service:note.label,detail:note.detail,sourceUrl:note.sourceUrl,checkedAt:note.checkedAt}]]]);let f=2166136261;for(let i=0;i<sig.length;i++)f=Math.imul(f^sig.charCodeAt(i),16777619);state.rounds['dish-details:program:you-pick-2'].sourceFingerprint=(f>>>0).toString(16);saved={sessionStorage:{[key]:JSON.stringify(state)},initialHistory:structuredClone(ui.win.history.state)};
 }finally{ui.close();}
 ui=await mount('',saved);try{await until(()=>ui.$('#dishLookup').open&&!ui.$('#dishDetailsStudyStart').hidden);assert.match(ui.$('#dishDetailsStudyStart').textContent,/Study recorded combination choices/);assert.match(ui.$('#dishPriceStudyStart').textContent,/Resume published dish special rates/);assert.match(ui.$('#studyRecoveryNotice').textContent,/dish details.*source changed/i);ui.click('#dishDetailsStudyStart');assert.equal(ui.$('#studyAnswer'),null);ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/wing and thigh/);}finally{ui.close();}
});
test('stale combination row cannot activate under ordinary service; typed alias opens exact special source',async()=>{
 const ui=await mount();try{await open(ui,'program:you-pick-2','Hickory Smoked Chicken Wings');const row=get(ui,'wings');assert.ok(row);const before=ui.win.location.href;ui.$('#dishServiceSelect').value='';row.click();assert.equal(ui.win.location.href,before);assert.equal(ui.win.document.activeElement.id,'dishLookupInput');assert.match(get(ui,'wings').textContent,/Buffalo sauce/i);
  edit(ui,'#dishServiceSelect','');query(ui,'Lunch Special');ui.click('#dishLookupResults [data-dish="cajun-fries-lunch-special"]');assert.equal(ui.$('#dishSelect').value,'cajun-fries-lunch-special');assert.equal(ui.win.document.activeElement.textContent,'You Pick 2 lunch special');
 }finally{ui.close();}
});
