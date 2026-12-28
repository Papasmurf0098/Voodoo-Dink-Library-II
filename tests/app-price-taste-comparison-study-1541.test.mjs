import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const q='Which beers under $8 have honey in the aroma?',scope='[data-action="compare-library-scope"]',prepare='[data-action="compare-study-prepare"]',back='[data-action="return-pairing-profile"]';
test('two eligible exact price and aroma matches prepare the full same recorded stage rather than generic palate',async()=>{
 const u=await mount('?drink=la-fin-du-monde&q='+encodeURIComponent(q));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="corona-light"]');
  const b=u.$(prepare);assert.ok(b);assert.match(b.textContent,/Prepare aroma study.*full stage/i);assert.equal(b.dataset.query,'Study aroma of La Fin du Monde and Corona Light');assert.match(b.getAttribute('aria-label'),/full recorded Aroma.*not price practice/i);
  const origin=u.win.location.href;u.click(prepare);const start=u.$('[data-action="study-start"]');await until(()=>!start.hidden);assert.match(start.textContent,/Study.*aroma/i);assert.equal(u.$('#studyAnswer'),null);
  start.click();u.click('[data-action="study-reveal"]');assert.match(u.$('#studyAnswer').textContent,/honey/i);u.click('[data-action="study-exit"]');
  await until(()=>!u.$(back).hidden);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(prepare));assert.equal(u.$('#compareOutput').dataset.compareId,'corona-light');assert.equal(u.$(scope).getAttribute('aria-pressed'),'true');
 }finally{u.close()}
});
test('a direct or unrelated candidate does not gain the full-stage price context or silently switch source',async()=>{
 const u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent(q));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');const f=u.$('#compareSearch');f.value='Corona Light';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.click('#compareResults [data-compare-id="corona-light"]');
  const b=u.$(prepare);assert.ok(!b||!/full stage|Prepare aroma/i.test(b.textContent));assert.equal(u.$('#comparePriceTastingContext').hidden,true);
 }finally{u.close()}
 const ordinary=await mount('?drink=la-fin-du-monde');try{
  if(!ordinary.$('#profileCompare').open)ordinary.click('#profileCompare summary');const f=ordinary.$('#compareSearch');f.value='Corona Light';f.dispatchEvent(new ordinary.win.Event('input',{bubbles:true}));ordinary.click('#compareResults [data-compare-id="corona-light"]');const b=ordinary.$(prepare);assert.ok(b);assert.match(b.textContent,/Prepare palate study/i);assert.doesNotMatch(b.textContent,/full stage/i);
 }finally{ordinary.close()}
});
