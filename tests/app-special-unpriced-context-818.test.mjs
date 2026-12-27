import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const open=async ui=>{ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');};
const edit=(ui,sel,value,event='change')=>{const field=ui.$(sel);field.value=value;field.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
test('an explicitly selected special with no verified rate retains its menu-note access without implying ordinary components',async()=>{
 const payload=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
 const row=payload.dishes.find(d=>d.id==='burger');const note=row.serviceEvidence.find(n=>n.label==='Happy Hour bar bites');note.checkedAt='2026-12-27';note.detail='Synthetic revised bar bites listing; price and portion not restated.';
 const ui=await mount('',{fetch:async path=>new Response(path.endsWith('food.json')?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'))});
 try{
  await open(ui);edit(ui,'#dishServiceSelect','program:happy-hour-bar-bites');edit(ui,'#dishLookupInput','Voodoo Smash Burger','input');
  const button=()=>ui.$('#dishLookupResults [data-dish="burger"]');const desc=()=>button().querySelector('.regular-dish-components');
  assert.ok(button());assert.equal(button().querySelector('.dish-program-rate'),null);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);
  assert.match(button().textContent,/Special price not verified for this note/i);assert.ok(desc());assert.equal(desc().hidden,true);assert.match(desc().textContent,/Regular menu: Double patty/i);
  assert.equal(ui.$('#dishSpecialDescriptionsToggle').hidden,false);ui.click('#dishSpecialDescriptionsToggle');assert.equal(desc().hidden,false);assert.match(desc().textContent,/Regular menu: Double patty/i);
  assert.equal(ui.$('[data-action="study-start-dish-price"]').hidden,true);
  ui.click('#dishLookupResults [data-dish="burger"]');await until(()=>ui.$('#selectedDish').textContent.includes('Synthetic revised bar bites listing'));
  assert.match(ui.$('#selectedDish').textContent,/Synthetic revised bar bites listing/);assert.doesNotMatch(ui.$('#selectedDish').textContent,/\$9\.99.*published special/i);
 }finally{ui.close();}
});
