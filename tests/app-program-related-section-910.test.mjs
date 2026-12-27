import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
test('Happy Hour category chart offers its separately counted exact cocktail section with explicit label',async()=>{
 const ui=await mount('?q=happy%20hour%20menu');try{
  const chart=ui.$('#dailyDrinkReference'),action=ui.$('#menuSectionQueryJump');
  assert.equal(chart.hidden,false);assert.equal(action.hidden,false);assert.match(action.textContent,/Browse Happy hour cocktails \(8\)/i);
  const original=ui.win.location.href;ui.click('#menuSectionQueryJump');assert.equal(ui.$('#resultCount').textContent,'8 profiles');assert.equal(ui.$('#menuSectionSelect').value,'happy-hour');assert.equal(chart.hidden,true);assert.equal(ui.$('#beverageHappyHourRates').hidden,false);
  ui.win.history.back();await until(()=>ui.win.location.href===original);assert.equal(chart.hidden,false);assert.equal(action.hidden,false);
 }finally{ui.close();}
});
test('Bourbon Bash chart links only the one exact cocktail, but ambiguous Tuesday, bucket, flight and incompatible family never get inferred section actions',async()=>{
 const ui=await mount('?family=Cocktail&q=bourbon%20bash%20drinks');try{const action=ui.$('#menuSectionQueryJump');assert.equal(action.hidden,false);assert.match(action.textContent,/named cocktail \(1\)/i);ui.click('#menuSectionQueryJump');assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.ok(ui.$('[data-drink-id="black-magic-lemonade"]'));}finally{ui.close();}
 for(const route of ['?q=fat%20tuesday%20drinks','?q=high%20noon%20buckets','?q=monthly%20whiskey%20flights','?q=brunch%20drink%20special','?family=Wine&q=happy%20hour%20menu']){
  const other=await mount(route);try{assert.equal(other.$('#dailyDrinkReference').hidden,false);assert.equal(other.$('#menuSectionQueryJump').hidden,true,route);}finally{other.close();}
 }
});
