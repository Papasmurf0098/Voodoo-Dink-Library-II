import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import {searchDishes,getPublishedDishLookupRate} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const start='[data-action="study-start-dish-price"]',panel='#studyPanel',answer='#studyAnswer',question='#studyQuestion',exit='[data-action="study-exit"]',reveal='[data-action="study-reveal"]';
const key='voodoo:study-session:v1';
const rounds=ui=>JSON.parse(ui.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
const edit=(ui,selector,value,kind='change')=>{const n=ui.$(selector);if(typeof value==='boolean')n.checked=value;else n.value=value;n.dispatchEvent(new ui.win.Event(kind,{bubbles:true}));};
const query=(ui,q)=>edit(ui,'#dishLookupInput',q,'input');
const service=(ui,s)=>edit(ui,'#dishServiceSelect',s);
const open=async(ui,s,q='')=>{if(!ui.$('#dishLookup').open){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));}if(q)query(ui,q);service(ui,s);};
const onlyAnswer=ui=>{ui.click(start);ui.click(reveal);return ui.$(answer).textContent;};
const retain=ui=>({sessionStorage:{[key]:ui.win.sessionStorage.getItem(key)},initialHistory:structuredClone(ui.win.history.state)});
test('exact eight program practice rosters preserve source scope and combo uses one program card only',async()=>{
 for(const [scope,n] of [['program:happy-hour',13],['program:happy-hour-bar-bites',8],['program:happy-hour-oysters',4],['program:happy-hour-wings',1],['program:fat-tuesdays',5],['program:wild-oyster-wednesday',4],['program:prime-rib-thursday',2],['program:you-pick-2',1]]){
  const ui=await mount();try{await open(ui,scope);assert.match(ui.$(start).textContent,new RegExp('Study published dish special rates \\('+n+'\\)'));ui.click(start);const r=rounds(ui)['dish-price:'+scope];assert.equal(r.cards.length+r.remaining.length,n);const expected=scope==='program:you-pick-2'?['combo:you-pick-2']:searchDishes(food,'',scope).filter(d=>getPublishedDishLookupRate(d,'',scope)).map(d=>d.id).sort();assert.deepEqual([...r.cards,...r.remaining].sort(),expected);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);assert.equal(ui.$('#dishLookupResults').hidden,true);assert.equal(ui.$(answer),null);}
  finally{ui.close();}
 }
});
test('Happy Hour oyster answer separates bar hours, oyster window and minimum, hides open chart and restores it',async()=>{
 const ui=await mount();try{await open(ui,'program:happy-hour-oysters','Raw Oysters');ui.$('#dishHappyHourRates').open=true;
  assert.match(ui.$('#dishLookupResults').textContent,/\$1\.55 each/);ui.click(start);assert.equal(ui.$(question).textContent,'Raw Oysters');assert.equal(ui.$('#dishHappyHourRates').hidden,true);assert.equal(ui.$('#dishHappyHourRates').open,true);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);assert.doesNotMatch(ui.$(panel).textContent,/\$1\.55|4–7 PM|minimum order/);
  ui.click(reveal);const a=ui.$(answer).textContent;assert.match(a,/\$1\.55 each/);assert.match(a,/4–7 PM; minimum order 3 oysters/i);assert.match(a,/Bar only.*Mon–Fri open–7 PM.*Mon–Thu 10 PM–close/is);assert.match(a,/2026-12-26.*confirm current price.*portion.*eligibility/i);assert.doesNotMatch(a,/\$15\.99|\$24\.99/);
  ui.click(exit);assert.equal(ui.$('#dishHappyHourRates').hidden,false);assert.equal(ui.$('#dishHappyHourRates').open,true);assert.equal(ui.$('#dishProgramPriceScope').hidden,false);assert.match(ui.$(start).textContent,/Resume published dish special rates/);assert.equal(ui.win.document.activeElement,ui.$(start));
 }finally{ui.close();}
});
test('Happy Hour bar bite portions and wings listing retain exact restrictions without inferred per-item price',async()=>{
 for(const [scope,q,rate,detail] of [
 ['program:happy-hour-bar-bites','Gumbo Ya Ya',/\$9\.99/,/Cup of Gumbo Ya Ya/],
 ['program:happy-hour-bar-bites','Voodoo Smash Burger',/\$9\.99/,/Single patty, not the regular double-patty dish/],
 ['program:happy-hour-bar-bites','Garden District Ceviche',/\$12/,/Separate listed rate; portion not restated/],
 ['program:happy-hour-bar-bites','Pear & Pecan Salad',/\$9\.99/,/Lunch portion of Pear & Pecan Salad/],
 ['program:happy-hour-wings','Hickory Smoked Chicken Wings',/\$1\.30 listing/,/Minimum order 3 wings/]
 ]){
  const ui=await mount();try{await open(ui,scope,q);assert.match(ui.$(start).textContent,/\(1\)/);const a=onlyAnswer(ui);assert.match(a,rate);assert.match(a,detail);assert.match(a,/Bar only/i);assert.doesNotMatch(a,/\$1\.30 each/);}
  finally{ui.close();}
 }
});
test('Fat Tuesday and Wild Wednesday retain distinct dine-in group and exact same-option conditions',async()=>{
 for(const [scope,q,rate,detail] of [
 ['program:fat-tuesdays','Blackened Chicken Po’ Boy',/Half off Po’ Boys \(group wording\)/,/Group listing only; confirm offered choice, portion and final price/],
 ['program:fat-tuesdays','Hickory Smoked Chicken Wings',/\$1\.30 listing/,/Minimum order 3 wings/],
 ['program:wild-oyster-wednesday','Raw Oysters',/\$1\.55 each/,/Minimum order 3 of the same oyster option/],
 ['program:wild-oyster-wednesday','Oysters Rockefeller',/\$2\.30 each/,/wood-fired Rockefeller only, not standalone dish price/i]
 ]){
  const ui=await mount();try{await open(ui,scope,q);assert.match(ui.$(start).textContent,/\(1\)/);const a=onlyAnswer(ui);assert.match(a,rate);assert.match(a,detail);assert.match(a,/dine-in only/i);assert.doesNotMatch(a,/bar only|Mon–Fri open–7|4–7 PM/i);if(q.includes('Po’ Boy'))assert.doesNotMatch(a,/\$\d/);}
  finally{ui.close();}
 }
});
test('Thursday prime rib keeps both exact separate source links and 12 oz, tomahawk is $99 but no guessed size',async()=>{
 const ui=await mount();try{await open(ui,'program:prime-rib-thursday','House-Smoked Angus Prime Rib');const a=onlyAnswer(ui);assert.match(a,/\$25/);assert.match(a,/12 oz House-Smoked Angus Prime Rib; accompaniments not restated/);assert.match(a,/dine-in only/i);assert.match(a,/October 12, 2026 PDF/);const links=[...ui.$(answer).querySelectorAll('a')].map(x=>x.getAttribute('href'));assert.deepEqual(links,['https://voodoobayou.com/menu/','https://voodoobayou.com/wp-content/uploads/2026/10/VB-MENU-Happy-Hour-10.12.26.pdf#page=2']);ui.click(exit);
  query(ui,'Cajun Tomahawk');const t=onlyAnswer(ui);assert.match(t,/\$99/);assert.match(t,/Cut size and accompaniments not restated/);assert.doesNotMatch(t,/12 oz|\$149\.99|\$125\.99/);
 }finally{ui.close();}
});
test('You Pick 2 standard combination is one source-backed card regardless of exact participating item query',async()=>{
 const ui=await mount();try{await open(ui,'program:you-pick-2');assert.match(ui.$('#dishLookupCount').textContent,/11 dishes/);assert.match(ui.$(start).textContent,/\(1\)/);
 ui.click(start);assert.equal(ui.$(question).textContent,'You Pick 2 standard combination');ui.click(reveal);const a=ui.$(answer).textContent;assert.match(a,/\$15\.99.*standard combination/is);assert.match(a,/Mon–Fri open–3 PM/);assert.match(a,/Choose one soup, salad or side and one entree/);assert.match(a,/Upgrades listed, not priced; not a per-item or drink price/);assert.doesNotMatch(a,/Gumbo Ya Ya|Chicken and Biscuit/);ui.click(exit);
 query(ui,'Gumbo Ya Ya');assert.match(ui.$(start).textContent,/Resume published dish special rates/);ui.click(start);assert.equal(ui.$(question).textContent,'You Pick 2 standard combination');assert.match(ui.$(answer).textContent,/\$15\.99/);ui.click(exit);
 query(ui,'zzzxxyyzz');assert.equal(ui.$(start).hidden,true);query(ui,'Gumbo Ya Ya');service(ui,'Lunch');assert.match(ui.$(start).textContent,/Study published dish prices/);assert.match(onlyAnswer(ui),/\$11\.99 small \/ \$21\.99 large/);
 }finally{ui.close();}
});
test('same dish regular and exact Happy Hour/Wednesday scoped study checkpoints remain separate after reload',async()=>{
 let ui=await mount(),saved;try{await open(ui,'Lunch','Raw Oysters');assert.match(onlyAnswer(ui),/\$15\.99 half dozen/);ui.click(exit);service(ui,'program:happy-hour-oysters');assert.match(onlyAnswer(ui),/4–7 PM/);ui.click(exit);service(ui,'program:wild-oyster-wednesday');assert.match(onlyAnswer(ui),/same oyster option/);ui.click(exit);saved=retain(ui);}
 finally{ui.close();}
 ui=await mount('',saved);try{await until(()=>ui.$('#dishLookup').open&&!ui.$(start).hidden);assert.match(ui.$(start).textContent,/Resume published dish special rates/);ui.click(start);assert.match(ui.$(answer).textContent,/same oyster option/);assert.doesNotMatch(ui.$(answer).textContent,/4–7 PM/);ui.click(exit);service(ui,'program:happy-hour-oysters');ui.click(start);assert.match(ui.$(answer).textContent,/4–7 PM/);ui.click(exit);service(ui,'Lunch');ui.click(start);assert.match(ui.$(answer).textContent,/\$15\.99 half dozen/);}
 finally{ui.close();}
});
test('typed program in Any service, regular options, zero, closed lookup and stale controls cannot start a special price round',async()=>{
 const ui=await mount();try{await open(ui,'','Wednesday');assert.equal(ui.$(start).hidden,true);query(ui,'You Pick 2');assert.equal(ui.$(start).hidden,true);service(ui,'program:you-pick-2');assert.equal(ui.$(start).hidden,false);
 query(ui,'no-such-menu-802');assert.equal(ui.$(start).hidden,true);ui.$(start).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);query(ui,'');
 edit(ui,'#dishRegularOptionsOnly',true);assert.equal(ui.$(start).hidden,true);edit(ui,'#dishRegularOptionsOnly',false);assert.equal(ui.$(start).hidden,false);
 ui.click('#dishLookup summary');await until(()=>ui.$(start).hidden);ui.$(start).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
 }finally{ui.close();}
});
test('changing an active exact oyster special to another program pauses old source even with the same item and rate',async()=>{
 const ui=await mount();try{await open(ui,'program:happy-hour-oysters','Raw Oysters');ui.$('#dishHappyHourRates').open=true;assert.match(onlyAnswer(ui),/4–7 PM/);
  service(ui,'program:wild-oyster-wednesday');assert.equal(ui.$(panel).hidden,true);assert.ok(rounds(ui)['dish-price:program:happy-hour-oysters']);assert.match(ui.$(start).textContent,/Study published dish special rates/);assert.equal(ui.$('#dishHappyHourRates').hidden,true);
  assert.match(onlyAnswer(ui),/same oyster option/);assert.doesNotMatch(ui.$(answer).textContent,/4–7 PM/);ui.click(exit);
  service(ui,'program:happy-hour-oysters');assert.match(ui.$(start).textContent,/Resume published dish special rates/);ui.click(start);assert.match(ui.$(answer).textContent,/4–7 PM/);
 }finally{ui.close();}
});
test('special source fingerprint missing or changed invalidates only that exact program on local recovery',async()=>{
 let ui=await mount(),saved;try{await open(ui,'Lunch','Raw Oysters');onlyAnswer(ui);ui.click(exit);service(ui,'program:wild-oyster-wednesday');onlyAnswer(ui);ui.click(exit);saved=ui.win.sessionStorage.getItem(key);}
 finally{ui.close();}
 for(const mutate of [r=>r.sourceFingerprint='wrong-source',r=>delete r.sourceFingerprint]){
  const raw=JSON.parse(saved);mutate(raw.rounds['dish-price:program:wild-oyster-wednesday']);ui=await mount('',{sessionStorage:{[key]:JSON.stringify(raw)}});
  try{await open(ui,'program:wild-oyster-wednesday','Raw Oysters');assert.match(ui.$(start).textContent,/Study published dish special rates/);assert.match(ui.$('#studyRecoveryNotice').textContent,/dish price.*source changed/i);assert.equal(rounds(ui)['dish-price:program:wild-oyster-wednesday'],undefined);assert.ok(rounds(ui)['dish-price:Lunch']);ui.click(start);assert.equal(ui.$(answer),null);}
  finally{ui.close();}
 }
});
test('exact 801 regular Lunch checkpoint remains compatible when new program slots are added',async()=>{
 // This revealed Raw Oysters checkpoint was generated in the verified 801 checkout, not synthesized from the candidate.
 const prior={version:1,rounds:{'dish-price:Lunch':{key:'dish-price:Lunch:raw-oysters',cards:['raw-oysters'],remaining:[],revisit:[],index:0,revealed:true,styleGuideOpen:false,sourceFingerprint:'a9924bce'}}};
 const ui=await mount('',{sessionStorage:{[key]:JSON.stringify(prior)}});
 try{await open(ui,'Lunch','Raw Oysters');assert.match(ui.$(start).textContent,/Resume published dish prices/);ui.click(start);assert.match(ui.$(answer).textContent,/\$15\.99 half dozen \/ \$24\.99 dozen/);assert.equal(rounds(ui)['dish-price:Lunch'].sourceFingerprint,'a9924bce');}
 finally{ui.close();}
});
