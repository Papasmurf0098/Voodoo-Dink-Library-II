import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const query=(ui,value)=>{const input=ui.$('#dishLookupInput');input.value=value;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('Kids and allergen references never display unrelated Happy Hour rates or ordinary dish-search instructions',async()=>{
 const ui=await mount('?dish=raw-oysters');try{
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  const service=ui.$('#dishServiceSelect');service.value='program:happy-hour-oysters';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  const guide=ui.$('#dishHappyHourRates'),note=ui.$('#dishOrdinaryLookupNote');
  assert.equal(guide.hidden,false);guide.open=true;assert.equal(note.hidden,false);
  for(const [value,selector] of [['Kids Menu','#dishKidsMenu'],['allergen guides','#dishAllergenGuides']]){
   query(ui,value);assert.equal(ui.$(selector).hidden,false);
   assert.equal(guide.hidden,true,'unrelated rate reference must be hidden');assert.equal(note.hidden,true,'ordinary guidance must be hidden');
   assert.equal(service.value,'program:happy-hour-oysters');assert.equal(ui.$('#dishSelect').value,'raw-oysters');
   query(ui,'Raw Oysters');assert.equal(guide.hidden,false);assert.equal(note.hidden,false);assert.match(ui.$('#dishLookupResults').textContent,/\$1\.55 each/);
  }
 }finally{ui.close();}
});
