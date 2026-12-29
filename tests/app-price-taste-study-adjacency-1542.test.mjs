import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const q='Which beers under $8 have honey in the aroma?',scope='[data-action="compare-library-scope"]',prepare='[data-action="compare-study-prepare"]',row='#comparePriceTastingContext';
test('the full-stage study shortcut stays directly after the matched answer, not above its focused heading or duplicated',async()=>{
 const u=await mount('?drink=la-fin-du-monde&q='+encodeURIComponent(q));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="corona-light"]');
  const slot=u.$('#compareStudyPrepareSlot'),panel=u.$(row);
  assert.equal(slot.previousElementSibling,panel);assert.equal(u.win.document.querySelectorAll(prepare).length,1);assert.match(u.$(prepare).textContent,/Prepare aroma study.*full stage/);
  const origin=u.win.location.href;u.click(prepare);await until(()=>!u.$('[data-action="return-pairing-profile"]').hidden);u.click('[data-action="return-pairing-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(prepare));assert.equal(u.$('#compareStudyPrepareSlot').previousElementSibling,u.$(row));
 }finally{u.close()}
});
test('ordinary comparison study retains its existing overview placement',async()=>{
 const u=await mount('?drink=la-fin-du-monde');try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');const f=u.$('#compareSearch');f.value='Corona Light';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.click('#compareResults [data-compare-id="corona-light"]');assert.equal(u.$('#compareStudyPrepareSlot').previousElementSibling.className,'compare-output-heading');assert.match(u.$(prepare).textContent,/Prepare palate study/);
 }finally{u.close()}
});
