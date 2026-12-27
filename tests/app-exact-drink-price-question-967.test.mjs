import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
const jump='#drinkQuestionJump',price='#profilePriceLookup';
test('exact drink price questions retain separate regular rate, printed unit and source with exact return',async()=>{
 for(const [query,rate,scope] of [['How much is Bourbon Peach Tea?',/\$13.99.*Cocktails/i,/Bourbon Peach Tea/],['Price of High Noon Black Cherry Vodka Seltzer',/\$7 each.*Bottles & Cans/i,/High Noon/],['How much is Mimosa?',/\$18 per person.*Brunch.*Bottomless.*Sat–Sun open–3 PM/i,/Mimosa/]]){
  const ui=await mount();try{submit(ui,query);const origin=ui.win.location.href;assert.match(ui.$(jump).textContent,/Recorded regular price/i);assert.match(ui.$(jump).textContent,scope);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profilePriceLookup');assert.match(ui.$(price).textContent,rate);assert.doesNotMatch(ui.$(price).textContent,/\$17.99|\$20/);assert.match(ui.$(price).textContent,/confirm current price, unit and service/i);assert.ok(ui.$(price+' a[href="https://voodoobayou.com/menu/"]'));ui.click('[data-action="close-profile"]');await until(()=>ui.win.location.href===origin);await until(()=>ui.win.document.activeElement.id==='drinkQuestionJump');assert.equal(ui.$('#searchInput').value,query);}finally{ui.close();}
 }
});
test('named drink with no verified regular rate is explicitly unknown; no group promotion is inferred',async()=>{
 const ui=await mount('?family=Wine');try{submit(ui,'Price of Meiomi Pinot Noir');assert.match(ui.$(jump).textContent,/No recorded regular price/);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profilePriceLookup');assert.match(ui.$(price).textContent,/No recorded regular price/);assert.doesNotMatch(ui.$(price).textContent,/\$\d|50%/);}finally{ui.close();}
});
test('partial, special or incompatible query never silently assigns a regular beverage rate',async()=>{
 for(const route of ['?q=Price%20of%20Bourbon%20Peach','?q=How%20much%20is%20Happy%20Hour%20Margarita%20on%20Friday','?family=Wine&q=Price%20of%20Bourbon%20Peach%20Tea','?scope=favorites&q=Price%20of%20Bourbon%20Peach%20Tea']){const ui=await mount(route);try{assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}}
});
