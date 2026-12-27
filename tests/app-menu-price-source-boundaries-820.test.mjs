import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const drinks=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')),food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
drinks.entries.find(e=>e.id==='black-magic-lemonade').menu.checkedAt='2026-12-27';
food.dishes.find(d=>d.id==='burger').checkedAt='2026-12-27';
const fetch=async path=>new Response(path.endsWith('drinks.json')?JSON.stringify(drinks):path.endsWith('food.json')?JSON.stringify(food):readFileSync(new URL(path,root),'utf8'));
const edit=(ui,sel,value,event='change')=>{const n=ui.$(sel);n.value=value;n.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
test('newer beverage listing keeps the drink visible but withholds historical prices',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=cocktails&q=Black+Magic+Lemonade',{fetch});try{
  assert.match(ui.$('#resultCount').textContent,/1 profile/);assert.ok(ui.$('.card-open[data-drink-id="black-magic-lemonade"]'));assert.ok(ui.$('[data-action="study-start-price"]').hidden);
  ui.click('.card-open[data-drink-id="black-magic-lemonade"]');await until(()=>ui.$('#profileService'));
  assert.equal(ui.$('.profile-regular-price'),null);assert.equal(ui.$('.profile-program-rate'),null);assert.match(ui.$('#profileService').textContent,/Menu listed/);
 }finally{ui.close();}
});
test('newer regular dish listing hides old regular price and practice without losing separately sourced special rate',async()=>{
 const ui=await mount('',{fetch});try{
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  edit(ui,'#dishServiceSelect','Lunch');edit(ui,'#dishLookupInput','Voodoo Smash Burger','input');const row=()=>ui.$('#dishLookupResults [data-dish="burger"]');
  assert.ok(row());assert.equal(row().querySelector('.dish-regular-rate'),null);assert.equal(ui.$('#dishRegularPriceScope').hidden,true);assert.equal(ui.$('[data-action="study-start-dish-price"]').hidden,true);
  edit(ui,'#dishServiceSelect','program:happy-hour-bar-bites');assert.match(row().querySelector('.dish-program-rate').textContent,/\$9\.99.*single patty/i);assert.equal(ui.$('[data-action="study-start-dish-price"]').hidden,false);
  ui.click('#dishLookupResults [data-dish="burger"]');await until(()=>ui.$('#selectedDishTitle')?.textContent==='Voodoo Smash Burger');assert.equal(ui.$('#selectedDish .dish-regular-prices'),null);assert.match(ui.$('#selectedDish').textContent,/single patty/i);
 }finally{ui.close();}
});
