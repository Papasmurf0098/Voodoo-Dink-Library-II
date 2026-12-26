import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import {getPublishedRegularDishRate,searchDishes} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const start='[data-action="study-start-dish-price"]',panel='#studyPanel',answer='#studyAnswer',question='#studyQuestion',exit='[data-action="study-exit"]',reveal='[data-action="study-reveal"]';
const key='voodoo:study-session:v1';
const rounds=ui=>JSON.parse(ui.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
const edit=(ui,selector,value,event='change')=>{const n=ui.$(selector);if(typeof value==='boolean')n.checked=value;else n.value=value;n.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
const query=(ui,q)=>edit(ui,'#dishLookupInput',q,'input');
const setService=(ui,s)=>edit(ui,'#dishServiceSelect',s);
const open=async(ui,service,word='')=>{if(!ui.$('#dishLookup').open){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));}if(word)query(ui,word);setService(ui,service);};
const snap=ui=>({sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)});
test('ordinary Lunch Dinner Brunch scopes use exact 53/53/10 source-supported dishes, not unscoped or special',async()=>{
 for(const [service,count] of [['Lunch',53],['Dinner',53],['Brunch',10]]){
  const ui=await mount();try{
   assert.ok(ui.$(start));assert.equal(ui.$(start).hidden,true);
   await open(ui,service);
   assert.match(ui.$(start).textContent,new RegExp('Study published dish prices \\('+count+'\\)'));
   const expected=searchDishes(food,'',service).filter(d=>getPublishedRegularDishRate(d,service)).map(d=>d.id).sort();
   assert.equal(expected.length,count);
   ui.click(start);const r=rounds(ui)['dish-price:'+service];assert.deepEqual([...r.cards,...r.remaining].sort(),expected);
   assert.equal(ui.$('#dishLookupResults').hidden,true);assert.equal(ui.$('#dishRegularPriceScope').hidden,true);
   assert.equal(ui.$(answer),null);assert.equal(ui.$('#catalogDeck').hidden,true);
  }finally{ui.close();}
 }
 const ui=await mount();try{await open(ui,'');assert.equal(ui.$(start).hidden,true);
 for(const s of ['program:happy-hour','program:you-pick-2','Dessert']){setService(ui,s);assert.equal(ui.$(start).hidden,true,s);}
 setService(ui,'Lunch');query(ui,'zzzxxyyzz');assert.equal(ui.$(start).hidden,true);query(ui,'');
 edit(ui,'#dishRegularOptionsOnly',true);assert.equal(ui.$(start).hidden,true);
 ui.$(start).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
 }finally{ui.close();}
});
test('Lunch raw oyster answer retains half and dozen separately, hides selected dish and returns exact lookup and focus',async()=>{
 const scrolled=[];const ui=await mount('?dish=raw-oysters',{onScrollIntoView:(id,settings)=>scrolled.push({id,settings})});try{
  await open(ui,'Lunch','Raw Oysters');assert.match(ui.$(start).textContent,/\(1\)/);
  const url=ui.win.location.href;assert.match(ui.$('#dishLookupResults').textContent,/\$15\.99 half dozen/);
  assert.equal(ui.$('#selectedDish').hidden,false);
  ui.click(start);assert.equal(ui.$('#studyTitle').textContent,'Published dish price practice');assert.equal(ui.$(question).textContent,'Raw Oysters');assert.equal(ui.$('#selectedDish').hidden,true);
  assert.doesNotMatch(ui.$(panel).textContent,/\$15\.99|\$24\.99/);
  ui.click(reveal);const t=ui.$(answer).textContent;assert.match(t,/\$15\.99 half dozen \/ \$24\.99 dozen/);assert.match(t,/Half dozen\/dozen labels as listed; not per-oyster special price/);assert.match(t,/Lunch/);assert.match(t,/2026-12-26.*confirm current price and portion/i);
  assert.equal(ui.$(answer+' a').getAttribute('href'),'https://voodoobayou.com/menu/');assert.equal(ui.$('[data-action="study-open-profile"]'),null);
  ui.click(exit);assert.equal(ui.$('#selectedDish').hidden,false);assert.equal(ui.$('#dishLookupResults').hidden,false);assert.equal(ui.$('#dishRegularPriceScope').hidden,false);
  assert.match(ui.$(start).textContent,/Resume published dish prices/);assert.equal(ui.win.document.activeElement,ui.$(start));assert.ok(scrolled.some(x=>x.id==='dishPriceStudyStart'&&x.settings.block==='nearest'));
  assert.equal(ui.$('#dishLookupInput').value,'Raw Oysters');assert.equal(ui.$('#dishServiceSelect').value,'Lunch');assert.equal(ui.win.location.href,url);
 }finally{ui.close();}
});
test('exact Dinner and Brunch price and portion answers never invent a standalone choice or optional included price',async()=>{
 for(const [service,q,rate,portion] of [
 ['Dinner','Gumbo Ya Ya',/\$12\.99 small \/ \$22\.99 large/,/Small\/Large labels as listed; not cup\/bowl equivalence/],
 ['Brunch','Avocado Toast',/\$20/,/Optional 2 bacon pieces \+\$3, not included in base/],
 ]){
  const ui=await mount();try{await open(ui,service,q);assert.match(ui.$(start).textContent,/\(1\)/);ui.click(start);ui.click(reveal);const t=ui.$(answer).textContent;assert.match(t,rate);assert.match(t,portion);assert.match(t,new RegExp(service));assert.match(t,/confirm current price and portion/i);}
  finally{ui.close();}
 }
});
test('same-tab reload restores exact local lookup and round, distinct Lunch Dinner checkpoints',async()=>{
 let ui=await mount();let saved;
 try{await open(ui,'Lunch','Raw Oysters');ui.click(start);ui.click(reveal);saved=snap(ui);assert.ok(saved.initialHistory.voodoo.dishLookup);assert.equal(saved.initialHistory.voodoo.dishLookup.service,'Lunch');}
 finally{ui.close();}
 ui=await mount('',saved);try{await until(()=>ui.$('#dishLookup').open&&!ui.$(start).hidden);assert.equal(ui.$('#dishLookupInput').value,'Raw Oysters');assert.match(ui.$(start).textContent,/Resume/);ui.click(start);assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);ui.click(exit);
  setService(ui,'Dinner');assert.match(ui.$(start).textContent,/Study published dish prices/);ui.click(start);ui.click(reveal);assert.match(ui.$(answer).textContent,/\$16\.99 half dozen/);ui.click(exit);assert.ok(rounds(ui)['dish-price:Lunch']);assert.ok(rounds(ui)['dish-price:Dinner']);setService(ui,'Lunch');ui.click(start);assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);
 }finally{ui.close();}
});
test('lookup query and matching-only changes pause stale rounds and reject hidden activation; exact return resumes',async()=>{
 const ui=await mount('?family=Water');try{
  await open(ui,'Lunch','Corn Ribs');assert.match(ui.$(start).textContent,/\(1\)/);ui.click(start);ui.click(reveal);assert.match(ui.$(answer).textContent,/\$8\.99/);
  edit(ui,'#dishMatchesOnly',true);assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$(start).hidden,true);assert.ok(rounds(ui)['dish-price:Lunch']);ui.$(start).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
  edit(ui,'#dishMatchesOnly',false);assert.match(ui.$(start).textContent,/Resume/);ui.click(start);assert.ok(ui.$(answer));
  query(ui,'zzzxxyyzz');assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$(start).hidden,true);query(ui,'Corn Ribs');assert.match(ui.$(start).textContent,/Resume/);ui.click(start);assert.match(ui.$(answer).textContent,/\$8\.99/);
  ui.click('#dishLookup summary');await until(()=>ui.$(panel).hidden);assert.equal(ui.$(start).hidden,true);assert.ok(rounds(ui)['dish-price:Lunch']);
 }finally{ui.close();}
});
test('dish-price fingerprint recovery rejects changed/absent exact source and preserves other price rounds, no persistent answer',async()=>{
 let ui=await mount('?family=Beer&q=Stella');let saved;
 try{ui.click('[data-action="study-start-price"]');ui.click(reveal);ui.click(exit);await open(ui,'Lunch','Raw Oysters');ui.click(start);ui.click(reveal);ui.click(exit);saved=snap(ui);assert.equal(ui.win.localStorage.length,0);assert.doesNotMatch(saved.sessionStorage[key],/\$15\.99|\$7 each/);}
 finally{ui.close();}
 for(const mutate of [r=>r.sourceFingerprint='changed',r=>delete r.sourceFingerprint]){
  const bad=structuredClone(saved);const raw=JSON.parse(bad.sessionStorage[key]);mutate(raw.rounds['dish-price:Lunch']);bad.sessionStorage[key]=JSON.stringify(raw);
  ui=await mount('?family=Beer&q=Stella',bad);try{await until(()=>ui.$('#dishLookup').open&&!ui.$(start).hidden);assert.match(ui.$(start).textContent,/Study published dish prices/);assert.ok(rounds(ui)['price:family:Beer']);assert.equal(rounds(ui)['dish-price:Lunch'],undefined);assert.match(ui.$('#studyRecoveryNotice').textContent,/dish price.*source changed/i);ui.click(start);assert.equal(ui.$(answer),null);ui.click('[data-action="study-end"]');assert.ok(rounds(ui)['price:family:Beer']);}
  finally{ui.close();}
 }
});
test('an active beverage price scan survives unchanged dish practice across an unrelated drink sort redraw',async()=>{
 const ui=await mount('?family=Beer&q=Stella');try{
  ui.click('#regularPriceScanToggle');assert.match(ui.$('#regularPriceScanToggle').textContent,/Hide regular prices/);
  await open(ui,'Lunch','Raw Oysters');ui.click(start);ui.click(reveal);
  edit(ui,'#sortSelect','name-desc');assert.ok(ui.$(answer));assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);
  ui.click(exit);assert.equal(ui.$('#regularPriceScanToggle').hidden,false);assert.match(ui.$('#regularPriceScanToggle').textContent,/Hide regular prices/);assert.match(ui.$('.card-regular-rate').textContent,/\$7 each/);
 }finally{ui.close();}
});
test('editing the lookup query to an equivalent exact price roster preserves the visible query on immediate same-tab reload',async()=>{
 let ui=await mount();let saved;
 try{await open(ui,'Lunch','Raw Oysters');ui.click(start);ui.click(reveal);query(ui,'raw oyster');assert.ok(ui.$(answer));assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);
  saved=snap(ui);assert.equal(saved.initialHistory.voodoo.dishLookup.query,'raw oyster');
 }finally{ui.close();}
 ui=await mount('',saved);try{await until(()=>ui.$('#dishLookup').open&&!ui.$(start).hidden);assert.equal(ui.$('#dishLookupInput').value,'raw oyster');ui.click(start);assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);}
 finally{ui.close();}
});
test('late optional food data cannot offer or start a dish-price round until exact records are available',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve;});
 const ui=await mount('',{fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$(start).hidden,true);assert.equal(ui.$(start).disabled,true);ui.$(start).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>ui.$('#dishLookup').hidden===false);await open(ui,'Lunch');assert.match(ui.$(start).textContent,/\(53\)/);
 }finally{ui.close();}
});
test('hidden lookup result cannot change selected dish or practice, and session storage failure keeps current-tab pause usable',async()=>{
 const ui=await mount('?dish=caesar',{configureSessionStorage(win){const proto=Object.getPrototypeOf(win.sessionStorage),original=proto.setItem;proto.setItem=function(k,v){if(this===win.sessionStorage)throw new Error('storage blocked');return original.call(this,k,v);};}});
 try{await open(ui,'Lunch','Raw Oysters');const stale=ui.$('#dishLookupResults [data-action="choose-dish"]');assert.ok(stale);const url=ui.win.location.href;
  ui.click(start);ui.click(reveal);assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);assert.match(ui.$(panel).textContent,/Reload recovery unavailable/);
  stale.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.ok(ui.$(answer));assert.equal(ui.win.location.href,url);
  ui.click(exit);assert.match(ui.$(start).textContent,/Resume published dish prices/);ui.click(start);assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);assert.match(ui.$(panel).textContent,/Reload recovery unavailable/);
 }finally{ui.close();}
});
