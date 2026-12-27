import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const drinks=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')),food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
for(const id of ['black-magic-lemonade','stella','ghost-blanco-tequila'])drinks.entries.find(e=>e.id===id).menu.checkedAt='2026-12-27';
food.dishes.find(d=>d.id==='burger').checkedAt='2026-12-27';
const fetch=async path=>new Response(path.endsWith('drinks.json')?JSON.stringify(drinks):path.endsWith('food.json')?JSON.stringify(food):readFileSync(new URL(path,root),'utf8'));
const edit=(ui,sel,value,event='change')=>{const n=ui.$(sel);n.value=value;n.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
test('only previously audited stale beverage prices have a recheck notice, without showing an old amount',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=cocktails&q=Black+Magic+Lemonade',{fetch});try{
  assert.match(ui.$('.card-price-recheck').textContent,/Price needs recheck/);assert.doesNotMatch(ui.$('.card-price-recheck').textContent,/\$/);assert.equal(ui.$('.card-open[data-drink-id="black-magic-lemonade"]').getAttribute('aria-describedby'),ui.$('.card-price-recheck').id);assert.ok(ui.$('[data-action="study-start-price"]').hidden);
  ui.click('.card-open[data-drink-id="black-magic-lemonade"]');await until(()=>ui.$('#profileService'));
  assert.match(ui.$('#profileService .profile-price-recheck').textContent,/Price needs recheck.*confirm.*current/i);assert.equal(ui.$('.profile-regular-price'),null);
 }finally{ui.close();}
 for(const [id,expected] of [['stella',true],['ghost-blanco-tequila',false],['bud-light',false]]){
  const profile=await mount('?drink='+id,{fetch});try{assert.equal(Boolean(profile.$('#profileService .profile-price-recheck')),expected,id);}finally{profile.close();}
 }
});
test('explicit stale regular dish scan explains missing amount, keeps audited special rate separate',async()=>{
 const ui=await mount('',{fetch});try{ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  edit(ui,'#dishServiceSelect','Lunch');edit(ui,'#dishLookupInput','Voodoo Smash Burger','input');const row=()=>ui.$('#dishLookupResults [data-dish="burger"]');assert.match(row().querySelector('.dish-price-recheck').textContent,/Price needs recheck/);assert.equal(row().querySelector('.dish-regular-rate'),null);
  edit(ui,'#dishServiceSelect','program:happy-hour-bar-bites');assert.equal(row().querySelector('.dish-price-recheck'),null);assert.match(row().querySelector('.dish-program-rate').textContent,/\$9\.99/);
  ui.click('#dishLookupResults [data-dish="burger"]');await until(()=>ui.$('#selectedDishTitle')?.textContent==='Voodoo Smash Burger');assert.match(ui.$('#selectedDish .dish-price-recheck').textContent,/Regular menu price needs recheck/i);assert.equal(ui.$('#selectedDish .dish-regular-prices'),null);
 }finally{ui.close();}
});
