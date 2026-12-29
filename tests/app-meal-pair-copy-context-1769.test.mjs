import test from 'node:test';import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const query='Compare prices of Garden District Ceviche at lunch and Voodoo Krewe Snapper at dinner';
const q=(u,text)=>{u.$('#searchInput').value=text;u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));};
const open=async u=>{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');};
test('one existing mixed meal copy button names both meal references and shares the live visible caveat with its fallback',async()=>{
 const u=await mount('?dish=raw-oysters&q='+encodeURIComponent(query));try{
  await open(u);const b=u.$('#dishNamedReferenceCopyButton'),field=u.$('#dishNamedPriceCopyText'),host=u.$('#dishNamedPriceCopy');
  assert.equal(b.getAttribute('aria-label'),'Copy menu price reference for Garden District Ceviche · Lunch regular and Voodoo Krewe Snapper · Dinner regular');
  assert.equal(b.getAttribute('aria-describedby'),'dishScopedPricePairScope');
  assert.equal(field.getAttribute('aria-describedby'),'dishScopedPricePairScope');
  assert.equal(u.$('#dishScopedPricePairScope'),u.$('#dishNamedPriceReference .serving-comparison-scope'));
  assert.equal(u.win.document.querySelectorAll('#dishScopedPricePairScope').length,1);
  Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}});u.click('#dishNamedReferenceCopyButton');await until(()=>!u.$('#dishNamedPriceCopyFallback').hidden);
  assert.match(field.value,/Ceviche[\s\S]*Snapper/);assert.match(field.value,/Separate printed prices, not current quotes/);
  q(u,'How much is Filet at dinner?');await until(()=>host.hidden);assert.equal(field.value,'');assert.equal(b.getAttribute('aria-describedby'),null);assert.equal(field.getAttribute('aria-describedby'),null);assert.equal(u.$('#dishScopedPricePairScope'),null);
  await open(u);assert.equal(b.getAttribute('aria-label'),null);assert.equal(b.getAttribute('aria-describedby'),null);assert.equal(u.win.document.querySelectorAll('#dishNamedReferenceCopyButton').length,1);
 }finally{u.close();}
});
