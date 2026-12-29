import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const words='Compare dinner prices for Gumbo Ya Ya and Raw Oysters',route='?family=Wine&dish=burger&q='+encodeURIComponent(words),jump='#foodProgramQueryJump',action='#foodPricePairingJump',back='#pairingQuestionReturn',panel='#dishNamedPriceReference';
test('one explicit action opens exact two-dish reviewed drink pairings without treating food price as beverage budget; return restores price comparison and local focus',async()=>{
 const u=await mount(route);try{
 await until(()=>!u.$(jump).hidden);u.click(jump);const origin=u.win.location.href,compare=u.$(panel).textContent;
 assert.match(u.$(action).textContent,/1 shared reviewed pairing/i);assert.equal(u.$(action).getAttribute('aria-describedby'),'foodPricePairingContext');assert.match(u.$('#foodPricePairingContext').textContent,/replace Voodoo Smash Burger.*keep drink filters.*food price is not a drink budget/is);
 assert.equal(u.$('#dishSelect').value,'burger');const button=u.$(action);button.dataset.count='99';button.click();assert.equal(u.win.location.href,origin);button.dataset.count='1';button.click();
 await until(()=>!u.$(back).hidden);assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(u.$('#tablePairingSelect').value,'raw-oysters');assert.equal(u.$('#searchInput').value,'');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');assert.equal(u.$('#drinkPriceLookupScope').hidden,true);
 assert.match(u.$('#tablePairingResults').textContent,/Santa Margherita Pinot Grigio/i);assert.match(u.$(back).textContent,/Back to dish price comparison/i);assert.equal(new URL(u.win.location.href).searchParams.has('second'),false);
 u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id==='foodPricePairingJump');
 assert.equal(u.$('#dishSelect').value,'burger');assert.equal(u.$('#dishServiceSelect').value,'Dinner');assert.equal(u.$(panel).hidden,false);assert.match(u.$(panel).textContent,/Gumbo Ya Ya.*Raw Oysters/is);
 }finally{u.close();}
});
test('zero shared wine matches explicitly shows separate options, without clearing the current wine filter',async()=>{
 const u=await mount('?family=Wine&q='+encodeURIComponent('Compare dinner prices for Filet and Raw Oysters'));try{
 await until(()=>!u.$(jump).hidden);u.click(jump);assert.match(u.$(action).textContent,/0 shared reviewed pairings.*separate options/i);assert.match(u.$('#foodPricePairingContext').textContent,/keep drink filters/i);
 u.click(action);await until(()=>!u.$(back).hidden);assert.equal(u.$('#dishSelect').value,'filet');assert.equal(u.$('#tablePairingSelect').value,'raw-oysters');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');assert.equal(u.$('#searchInput').value,'');
 assert.doesNotMatch(u.$('#tablePairingCount').textContent,/1 shared reviewed pairing/);
 }finally{u.close();}
});
test('same-tab exact source comparison return persists through reload; forged meal scope is rejected',async()=>{
 let u=await mount(route),saved,target;try{await until(()=>!u.$(jump).hidden);u.click(jump);u.click(action);await until(()=>!u.$(back).hidden);saved=structuredClone(u.win.history.state);target=u.win.location.search;assert.equal(saved.voodoo.pairingQuestionReturn.foodMeal,'Dinner');}finally{u.close();}
 u=await mount(target,{initialHistory:saved,initialBackEntry:{route,state:null}});try{assert.equal(u.$(back).hidden,false);}finally{u.close();}
 saved.voodoo.pairingQuestionReturn.foodMeal='Brunch';
 u=await mount(target,{initialHistory:saved,initialBackEntry:{route,state:null}});try{assert.equal(u.$(back).hidden,true);}finally{u.close();}
});
test('optional food outage leaves exact price-to-pairing Return dormant until both dish identities are verified; forged second never restores',async()=>{
 let u=await mount(route),saved,target,originState;try{
 await until(()=>!u.$(jump).hidden);u.click(jump);originState=structuredClone(u.win.history.state);u.click(action);await until(()=>!u.$(back).hidden);saved=structuredClone(u.win.history.state);target=u.win.location.search;
 }finally{u.close();}
 for(const forged of [false,true]){
 let release;const pending=new Promise(r=>release=r),initial=structuredClone(saved);if(forged)initial.voodoo.pairingQuestionReturn.second='filet';
 const food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 u=await mount(target,{initialHistory:initial,initialBackEntry:{route,state:originState},fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(u.$(back).hidden,true);release(food());await until(()=>!u.$('#dishSelect').disabled);
 if(forged){assert.equal(u.$(back).hidden,true);assert.equal(u.win.history.state.voodoo.pairingQuestionReturn,null);}else{await until(()=>!u.$(back).hidden);assert.equal(u.$('#tablePairingSelect').value,'raw-oysters');}
 }finally{release(food());u.close();}
 }
});
test('zero-result comparison promises separate options only if the existing table supports that exact scope',async()=>{
 const u=await mount('?family=Wine&flavor=Smoke&q='+encodeURIComponent('Compare dinner prices for Filet and Raw Oysters'));try{
 await until(()=>!u.$(jump).hidden);u.click(jump);assert.match(u.$(action).textContent,/0 shared reviewed pairings/i);assert.match(u.$('#foodPricePairingContext').textContent,/no shared match.*keep drink filters/i);assert.doesNotMatch(u.$(action).textContent,/browse separate options/i);
 u.click(action);await until(()=>!u.$(back).hidden);assert.equal(u.$('#tablePairingSeparateNonalcoholic').hidden,true);assert.equal(new URL(u.win.location.href).searchParams.get('flavor'),'Smoke');
 }finally{u.close();}
});
test('pending search hides the previous pair source and cannot execute its now-stale pairing action',async()=>{
 const u=await mount(route);try{
 await until(()=>!u.$(jump).hidden);u.click(jump);const stale=u.$(action),origin=u.win.location.href;
 const input=u.$('#searchInput');input.value='Chardonnay';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));
 assert.equal(u.$(panel).hidden,true);stale.click();assert.equal(u.win.location.href,origin);assert.equal(u.$('#dishSelect').value,'burger');
 await until(()=>new URL(u.win.location.href).searchParams.get('q')==='Chardonnay');assert.equal(u.$(panel).hidden,true);
 }finally{u.close();}
});
