import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';import{fetchStrengthCatalog}from'./strength-synthetic-fixture.mjs';
const row='#compareStrengthReference';
async function comparison(left,right,fn){
 const ui=await mount('?drink='+left+'&compare='+right,right==='singin-in-havana'?{fetch:fetchStrengthCatalog()}:{});
 try{await until(()=>ui.$('#compareOutput:not([hidden])'));return await fn(ui);}
 finally{ui.close();}
}
test('comparison keeps the original numbers and separately exposes exact source scope without a venue claim',async()=>{
 await comparison('evan-williams-1783-small-batch','singin-in-havana',ui=>{
  const cells=[...ui.$(row).querySelectorAll('[data-strength-evidence]')];
  assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['matched','recorded-only']);
  assert.match(cells[0].textContent,/45\.0% ABV.*90\.0 proof/s);
  assert.match(cells[0].textContent,/Proof explicitly sourced.*ABV recorded/s);
  const link=cells[0].querySelector('a');assert.match(link.href,/evanwilliams\.com/);assert.match(link.getAttribute('aria-label'),/Evan Williams 1783/);
  assert.equal(cells[1].querySelector('a'),null);assert.match(cells[1].textContent,/4\.5% ABV/s);
  assert.match(ui.$(row).textContent,/not verified venue strength or serving size/);
  assert.equal(ui.$('#profileSources').open,false);
 });
});
test('comparison distinguishes actual menu conflict, differing source samples, and label-dependent references',async()=>{
 await comparison('abita-purple-haze','bud-light',ui=>{
  const cells=[...ui.$(row).querySelectorAll('[data-strength-evidence]')];
  assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['matched','conflict']);
  assert.match(cells[1].textContent,/5\.0%.*4\.2%/s);assert.equal(cells[1].querySelector('a'),null);
  assert.equal(ui.$('#compareConfirmation').previousElementSibling,ui.$(row));
 });
 await comparison('slaughter-house-american-whiskey','bakers-7-year-single-barrel-bourbon',ui=>{
  assert.deepEqual([...ui.$(row).querySelectorAll('[data-strength-evidence]')].map(c=>c.dataset.strengthEvidence),['conflict','label-check']);
  const cells=[...ui.$(row).querySelectorAll('[data-strength-evidence]')];assert.equal(cells[0].querySelector('a'),null);assert.match(cells[1].querySelector('a').href,/breakingbourbon/);assert.match(cells[1].textContent,/Label check needed/);
 });
 await comparison('caymus','the-big-lebowski',ui=>{
  assert.equal(ui.$(row).querySelector('[data-strength-evidence]'),null);
  assert.match(ui.$(row).textContent,/Check bottle vintage/);assert.match(ui.$(row).textContent,/ABV not published/);
 });
});
