import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes,searchDishRegularOptions} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const details='#dishDetailsStudyStart',price='#dishPriceStudyStart',panel='#studyPanel',answer='#studyAnswer',reveal='[data-action="study-reveal"]',exit='[data-action="study-exit"]';
const key='voodoo:study-session:v1';
const edit=(ui,selector,value,event='change')=>{const e=ui.$(selector);if(typeof value==='boolean')e.checked=value;else e.value=value;e.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
const query=(ui,q)=>edit(ui,'#dishLookupInput',q,'input');
const rounds=ui=>JSON.parse(ui.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
async function open(ui,service='',q='',options=false){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));edit(ui,'#dishServiceSelect',service);edit(ui,'#dishRegularOptionsOnly',options);query(ui,q);}
test('ordinary named service details recall has exactly the same source-backed local roster and separate price action',async()=>{
 for(const [service,n] of [['Lunch',53],['Dinner',53],['Brunch',11],['Dessert',5]]){
  const ui=await mount();try{
   assert.ok(ui.$(details));assert.equal(ui.$(details).hidden,true);
   await open(ui,service);assert.match(ui.$(details).textContent,new RegExp('Study recorded dish details \\('+n+'\\)'));
   assert.equal(ui.$(price).hidden,false);
   ui.click(details);const r=rounds(ui)['dish-details:menu:'+service];
   const expected=searchDishes(food,'',service).filter(d=>d.status==='listed'&&d.sourceUrl==='https://voodoobayou.com/menu/').map(d=>d.id).sort();
   assert.deepEqual([...r.cards,...r.remaining].sort(),expected);assert.equal(expected.length,n);
   assert.equal(ui.$('#dishLookupResults').hidden,true);assert.equal(ui.$('#dishRegularPriceScope').hidden,true);assert.equal(ui.$(answer),null);
  }finally{ui.close();}
 }
});
test('single dish detail answer shows recorded components, scope/date and source without price or recipe inference',async()=>{
 const ui=await mount('?dish=carbonara');try{
  await open(ui,'Lunch','Cajun Carbonara');assert.match(ui.$(details).textContent,/\(1\)/);
  const history=ui.win.location.href;ui.click(details);
  assert.equal(ui.$('#studyQuestion').textContent,'Cajun Carbonara');assert.equal(ui.$('#selectedDish').hidden,true);assert.doesNotMatch(ui.$(panel).textContent,/rigatoni/i);
  ui.click(reveal);const t=ui.$(answer).textContent;
  assert.match(t,/Rigatoni, smoked pork belly, poached egg, shaved Parmesan and peas/);
  assert.match(t,/Lunch \/ Dinner/);assert.match(t,/not a complete recipe or allergen/i);
  assert.doesNotMatch(t,/Crab cake|\$19\.99/i);assert.equal(ui.$(answer+' a').href,'https://voodoobayou.com/menu/');
  assert.equal(ui.$('[data-action="study-open-profile"]'),null);ui.click(exit);
  assert.equal(ui.win.document.activeElement,ui.$(details));assert.match(ui.$(details).textContent,/Resume recorded dish details/);
  assert.equal(ui.win.location.href,history);assert.equal(ui.$('#selectedDish').hidden,false);assert.equal(ui.$(price).hidden,false);
 }finally{ui.close();}
});
test('option-only round recalls exact regular additions and omission request without making dietary or price claims',async()=>{
 const ui=await mount();try{
  await open(ui,'','',true);
  assert.match(ui.$(details).textContent,/Study recorded ordering options \(6\)/);assert.equal(ui.$(price).hidden,true);
  query(ui,'vegan');assert.match(ui.$(details).textContent,/\(1\)/);ui.click(details);assert.match(ui.$('#studyQuestion').textContent,/Mushroom/);
  ui.click(reveal);const t=ui.$(answer).textContent;
  assert.match(t,/Grilled chicken.*Shrimp.*Steak/s);assert.match(t,/omit both Grana Padano and herb butter/);assert.match(t,/not a dietary or allergen guarantee/);assert.match(t,/Separate from the base dish.*not confirmed for specials/s);
  assert.doesNotMatch(t,/Crab cake|\$\d/);assert.equal(ui.$(answer+' a').href,'https://voodoobayou.com/menu/');
  ui.click(exit);assert.match(ui.$(details).textContent,/Resume recorded ordering options/);assert.equal(ui.win.document.activeElement,ui.$(details));
  assert.equal(ui.win.localStorage.length,0);
  edit(ui,'#dishServiceSelect','program:happy-hour');assert.equal(ui.$(details).hidden,true);
  ui.$(details).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
 }finally{ui.close();}
});
test('menu details and price rounds preserve distinct exact same-tab checkpoints across reload',async()=>{
 let ui=await mount(),saved;
 try{
  await open(ui,'Lunch','Cajun Carbonara');ui.click(price);ui.click(reveal);ui.click(exit);
  ui.click(details);ui.click(reveal);saved={sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)};
  assert.ok(rounds(ui)['dish-price:Lunch']);assert.ok(rounds(ui)['dish-details:menu:Lunch']);assert.doesNotMatch(saved.sessionStorage[key],/Rigatoni|\$19\.99/);
 }finally{ui.close();}
 ui=await mount('',saved);try{
  await until(()=>ui.$('#dishLookup').open&&!ui.$(details).hidden);
  assert.match(ui.$(details).textContent,/Resume recorded dish details/);assert.match(ui.$(price).textContent,/Resume published dish prices/);
  ui.click(details);assert.match(ui.$(answer).textContent,/Rigatoni/);ui.click(exit);ui.click(price);assert.match(ui.$(answer).textContent,/\$19\.99/);ui.click(exit);
  edit(ui,'#dishServiceSelect','Dinner');assert.match(ui.$(details).textContent,/Study recorded dish details/);
  edit(ui,'#dishServiceSelect','Lunch');assert.match(ui.$(details).textContent,/Resume recorded dish details/);
 }finally{ui.close();}
});
test('no details round in unscoped ordinary, special, empty or closed lookup',async()=>{
 const ui=await mount();try{
  await open(ui);assert.equal(ui.$(details).hidden,true);
  edit(ui,'#dishServiceSelect','program:happy-hour');assert.equal(ui.$(details).hidden,true);assert.equal(ui.$(price).hidden,false);
  edit(ui,'#dishServiceSelect','Lunch');query(ui,'zzzzxxyy');assert.equal(ui.$(details).hidden,true);
  query(ui,'Cajun Carbonara');ui.click(details);ui.click(reveal);ui.click(exit);
  const saved=rounds(ui);assert.ok(saved['dish-details:menu:Lunch'].sourceFingerprint);
  ui.click('#dishLookup summary');await until(()=>ui.$(details).hidden);assert.equal(ui.$(panel).hidden,true);
 }finally{ui.close();}
});

test('changed source text or missing fingerprint invalidates only the exact details round',async()=>{
 let ui=await mount(),saved;
 try{
  await open(ui,'Lunch','Cajun Carbonara');ui.click(price);ui.click(reveal);ui.click(exit);ui.click(details);ui.click(reveal);ui.click(exit);
  saved={sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)};
 }finally{ui.close();}
 for(const changedSource of [true,false]){
  const opts=structuredClone(saved);
  if(changedSource){
   const payload=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
   payload.dishes.find(d=>d.id==='carbonara').components+='; synthetic source correction';
   opts.fetch=async path=>new Response(path.endsWith('food.json')?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'));
  }else{
   const data=JSON.parse(opts.sessionStorage[key]);delete data.rounds['dish-details:menu:Lunch'].sourceFingerprint;opts.sessionStorage[key]=JSON.stringify(data);
  }
  ui=await mount('',opts);try{
   await until(()=>ui.$('#dishLookup').open&&!ui.$(details).hidden);
   assert.match(ui.$(details).textContent,/Study recorded dish details/);
   assert.match(ui.$(price).textContent,/Resume published dish prices/);
   assert.ok(rounds(ui)['dish-price:Lunch']);
   assert.match(ui.$('#studyRecoveryNotice').textContent,/dish details.*source changed/i,'changedSource='+changedSource);
   ui.click(details);assert.equal(ui.$(answer),null);
   ui.click(reveal);
   if(changedSource)assert.match(ui.$(answer).textContent,/synthetic source correction/);
  }finally{ui.close();}
 }
});
test('local lookup changes do not disturb active beverage practice; exact matching-only detour preserves dish details',async()=>{
 const ui=await mount('?family=Water');try{
  await open(ui,'Lunch','Corn Ribs');ui.click(details);ui.click(reveal);
  assert.match(ui.$(answer).textContent,/Cane vinegar aioli/);
  edit(ui,'#dishMatchesOnly',true);assert.equal(ui.$(panel).hidden,true);assert.ok(rounds(ui)['dish-details:menu:Lunch']);
  edit(ui,'#dishMatchesOnly',false);assert.match(ui.$(details).textContent,/Resume/);ui.click(details);assert.match(ui.$(answer).textContent,/Cane vinegar aioli/);
 }finally{ui.close();}
 const beer=await mount('?family=Beer&q=Stella');try{
  beer.click('[data-action="study-start-price"]');beer.click(reveal);const t=beer.$(answer).textContent;
  await open(beer,'Lunch','Cajun Carbonara');query(beer,'Corn Ribs');assert.equal(beer.$(answer).textContent,t);
  beer.click(exit);assert.match(beer.$(details).textContent,/Study recorded dish details/);
 }finally{beer.close();}
});
test('optional menu load and unavailable storage cannot start stale details or leak answer text',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve});
 const ui=await mount('',{fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$(details).hidden,true);assert.equal(ui.$(details).disabled,true);
  ui.$(details).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$('#dishLookup').hidden);
  await open(ui,'Lunch','Cajun Carbonara');assert.match(ui.$(details).textContent,/\(1\)/);
 }finally{ui.close();}
 const blocked=await mount('',{configureSessionStorage(win){const proto=Object.getPrototypeOf(win.sessionStorage),old=proto.setItem;proto.setItem=function(k,v){if(this===win.sessionStorage)throw Error('blocked');return old.call(this,k,v)}}});
 try{
  await open(blocked,'Lunch','Cajun Carbonara');blocked.click(details);blocked.click(reveal);
  assert.match(blocked.$(panel).textContent,/Reload recovery unavailable/);blocked.click(exit);
  assert.match(blocked.$(details).textContent,/Resume recorded dish details/);blocked.click(details);assert.match(blocked.$(answer).textContent,/Rigatoni/);
  assert.equal(blocked.win.localStorage.length,0);
 }finally{blocked.close();}
});
test('name-only brunch listing retains actual unspecified ingredients and explicit historical-recipe caveat',async()=>{
 const ui=await mount();try{
  await open(ui,'Brunch','Watermelon Salad');
  assert.match(ui.$(details).textContent,/\(4\)/,'three Benedicts also record this side choice');query(ui,'listed as a brunch side');
  assert.match(ui.$(details).textContent,/\(1\)/);assert.equal(ui.$(price).hidden,true);
  ui.click(details);ui.click(reveal);
  const t=ui.$(answer).textContent;assert.match(t,/Listed as a brunch side; current ingredients are not specified/);
  assert.match(t,/Do not assume the previous full salad’s feta, fennel or vinaigrette recipe/);
  assert.match(t,/not a complete recipe or allergen statement/);
 }finally{ui.close();}
});
