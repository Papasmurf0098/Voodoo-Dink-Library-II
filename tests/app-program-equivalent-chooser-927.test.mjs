import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function choose(ui,query){ui.click('#filterToggle');ui.click('#programReferenceChooser summary');const select=ui.$('#programReferenceSelect');select.value=query;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));ui.click('#programReferenceOpen');}
test('opening the program already shown is focus-only even from an equivalent alias',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=happy%20hour%20prices');try{
  const before=ui.win.location.href,len=ui.win.history.length;choose(ui,'happy hour menu');
  assert.equal(ui.win.location.href,before);assert.equal(ui.win.history.length,len);assert.equal(ui.$('#searchInput').value,'happy hour prices');
  assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');assert.equal(ui.$('#filterToggle').getAttribute('aria-expanded'),'false');assert.equal(ui.$('#programSearchReturn').hidden,true);
 }finally{ui.close();}
});
test('choosing a different exact program still pushes a distinct search and offers return',async()=>{
 const ui=await mount('?q=happy%20hour%20prices');try{const before=ui.win.location.href;choose(ui,'fat tuesday drinks');assert.equal(ui.$('#searchInput').value,'fat tuesday drinks');assert.equal(ui.$('#programSearchReturn').hidden,false);ui.click('#programSearchReturn');await until(()=>ui.win.location.href===before);assert.equal(ui.$('#searchInput').value,'happy hour prices');}finally{ui.close();}
});
