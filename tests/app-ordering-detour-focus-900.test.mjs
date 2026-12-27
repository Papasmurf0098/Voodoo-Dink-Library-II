import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const q=(ui,selector,value)=>{const input=ui.$(selector);input.value=value;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('global ordering detour focuses the answer after the native disclosure toggle, not the editable search field',async()=>{
 for(const [query,selector,heading] of [['kids mac','#dishKidsMenu','dishKidsMenuTitle'],['brunch toast','#dishBrunchStandalone','dishBrunchStandaloneTitle'],['allergy menu','#dishAllergenGuides','dishAllergenGuidesTitle']]){
  const ui=await mount('?family=RTD&dish=raw-oysters&q='+encodeURIComponent(query));try{
   const lookup=ui.$('#dishLookup'),href=ui.win.location.href;
   const toggled=new Promise(resolve=>lookup.addEventListener('toggle',resolve,{once:true}));
   ui.click('.empty-state [data-action="open-menu-ordering-reference"]');await toggled;
   assert.equal(ui.$(selector).hidden,false);assert.equal(ui.win.document.activeElement.id,heading);
   assert.equal(ui.$('#dishLookupInput').value,query);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,href);
  }finally{ui.close();}
 }
});
test('table budget detour focuses the actual standalone price reference, retains the table, and ordinary disclosure focuses search',async()=>{
 const ui=await mount('?dish=raw-oysters');try{
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const select=ui.$('#tablePairingSelect');select.value='gumbo';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  q(ui,'#tablePairingSearch','$6');const lookup=ui.$('#dishLookup'),toggled=new Promise(resolve=>lookup.addEventListener('toggle',resolve,{once:true}));
  ui.click('[data-action="table-ordering-reference"]');await toggled;
  assert.equal(ui.win.document.activeElement.id,'dishBrunchStandaloneTitle');assert.equal(select.value,'gumbo');assert.equal(ui.$('#dishLookupInput').value,'$6');
  const closed=new Promise(resolve=>lookup.addEventListener('toggle',resolve,{once:true}));lookup.open=false;await closed;
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
 }finally{ui.close();}
});
