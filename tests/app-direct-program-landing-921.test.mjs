import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('fresh public source-only URL lands on the actual chart or counted named-section action, not its zero-results count',async()=>{
 for(const [route,focus] of [['?family=Wine&q=fat%20tuesday%20drinks','dailyDrinkReferenceTitle'],['?family=Cocktail&q=after%20dinner%20drinks','menuSectionQueryJump'],['?q=Cabernet','resultCount'],['?family=Wine&q=fat%20tuesday%20drinks#resultCount','resultCount']]){
  const ui=await mount(route);try{assert.equal(ui.win.document.activeElement.id,focus,route);}finally{ui.close();}
 }
});
test('same-tab history restore of a source query preserves saved scroll rather than jumping again',async()=>{
 const query='?family=Wine&q=fat%20tuesday%20drinks';let snapshot;let ui=await mount(query);try{snapshot=structuredClone(ui.win.history.state);snapshot.voodoo.collectionCheckpoint=true;snapshot.voodoo.scrollY=432;}finally{ui.close();}
 ui=await mount(query,{initialHistory:snapshot});try{assert.equal(ui.win.scrollY,432);assert.notEqual(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');}finally{ui.close();}
});
