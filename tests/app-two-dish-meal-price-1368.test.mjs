import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'))),dish=id=>food.find(d=>d.id===id),jump='#foodProgramQueryJump',panel='#dishNamedPriceReference';
test('two exact regular dish amounts compare only within one named meal and equal printed portion label, not serving equivalence',()=>{
 let c=cat.compareDishRegularPrices(dish('filet'),dish('ribeye'),'Dinner');
 assert.equal(c.firstRate.rate,'$49.99');assert.equal(c.secondRate.rate,'$64.99');
 assert.deepEqual(c.comparisons,[{label:'listed base amount',firstCents:4999,secondCents:6499,differenceCents:1500}]);
 c=cat.compareDishRegularPrices(dish('raw-oysters'),dish('wood-oysters'),'Dinner');assert.equal(c.firstRate.rate,'$16.99 half dozen / $24.99 dozen');assert.equal(c.secondRate.rate,'$18.99');assert.deepEqual(c.comparisons,[]);
 c=cat.compareDishRegularPrices(dish('avocado-toast'),dish('filet'),'Dinner');assert.equal(c.firstRate,null);assert.deepEqual(c.comparisons,[]);
 c=cat.compareDishRegularPrices(dish('filet'),dish('ribeye'),'program:happy-hour');assert.deepEqual(c.comparisons,[]);
});
test('exact two-dish dinner comparison opens both dated rates with matching-portion difference, no selection or drink compare',async()=>{
 const q='Which is cheaper at dinner: Filet or Cajun Ribeye?',u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
 await until(()=>!u.$(jump).hidden);const route=u.win.location.href;
 assert.match(u.$(jump).textContent,/Dinner.*Filet.*\$49\.99.*Cajun Ribeye.*\$64\.99.*Filet \$15\.00 lower/is);
 assert.equal(u.$('#drinkQuestionJump').hidden,true);u.click(jump);assert.equal(u.$(panel).hidden,false);
 assert.match(u.$(panel).textContent,/Filet.*\$49\.99.*Cajun Ribeye.*\$64\.99.*Filet \$15\.00 lower.*printed amounts.*not.*serving/is);
 assert.match(u.$(panel).textContent,/2026-12-26/);assert.equal(u.$(panel+' a[href="https://voodoobayou.com/menu/"]').getAttribute('href'),'https://voodoobayou.com/menu/');
 assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,route);assert.equal(u.$('#dishServiceSelect').value,'Dinner');assert.equal(u.win.document.activeElement.id,'dishNamedPriceReference');
 u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{u.close();}
});
test('different printed portions and missing ordinary prices stay separate; no fabricated lower-priced option',async()=>{
 let u=await mount('?q='+encodeURIComponent('Compare dinner prices for Raw Oysters and Wood-Fired Oysters'));try{await until(()=>!u.$(jump).hidden);u.click(jump);assert.match(u.$(panel).textContent,/half dozen.*dozen.*5 oysters.*No exact comparable printed amount/is);assert.doesNotMatch(u.$(panel).textContent,/\$[0-9.]+ lower/);}finally{u.close();}
 u=await mount('?q='+encodeURIComponent('Compare dinner prices for Avocado Toast and Filet'));try{await until(()=>!u.$(jump).hidden);u.click(jump);assert.match(u.$(panel).textContent,/Avocado Toast.*No recorded Dinner price.*Filet.*\$49\.99.*No exact comparable printed amount/is);assert.doesNotMatch(u.$(panel).textContent,/\$20/);}finally{u.close();}
});
test('names containing and are resolved as exact pairs only and no partial or special price question activates',async()=>{
 let u=await mount('?q='+encodeURIComponent('Compare lunch prices for Chicken and Waffles and Filet'));try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Chicken and Waffles.*\$26\.99.*Filet.*\$49\.99/is);}finally{u.close();}
 for(const q of ['Compare dinner prices for Cajun and Filet','Compare happy hour prices for Raw Oysters and Wood-Fired Oysters','Compare dinner prices for Bellini and Filet','Compare dinner prices for Filet and Filet']){
 u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true,q);}finally{u.close();}
 }
});
test('exact pair source comparison resumes only in its own blank meal lookup and survives optional menu retry; changed local filters require explicit reopening',async()=>{
 const q='Compare dinner prices for Filet and Cajun Ribeye',route='?family=Wine&q='+encodeURIComponent(q);let calls=0,saved;
 let u=await mount(route,{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});try{
 await until(()=>!u.$('#foodProgramQueryRetry').hidden);assert.equal(u.$(jump).hidden,true);u.click('#foodProgramQueryRetry');await until(()=>!u.$(jump).hidden);assert.equal(u.$('#dishLookup').open,false);u.click(jump);
 assert.equal(u.$(panel).hidden,false);saved=structuredClone(u.win.history.state);
 }finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{
 assert.equal(u.$(panel).hidden,false);const input=u.$('#dishLookupInput');input.value='gumbo';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(panel).hidden,true);
 u.click(jump);assert.equal(input.value,'');assert.equal(u.$(panel).hidden,false);
 const only=u.$('#dishMatchesOnly');only.checked=true;only.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$(panel).hidden,true);
 u.click(jump);assert.equal(only.checked,false);assert.equal(u.$(panel).hidden,false);assert.equal(u.$('#dishSelect').value,'');
 }finally{u.close();}
});
