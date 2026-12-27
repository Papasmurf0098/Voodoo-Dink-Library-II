import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const forward='#programFoodReferenceOpen',reverse='#programFoodReferenceBack';
const set=(ui,id,value,event='change')=>{const n=ui.$(id);n.value=value;n.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
test('return from a beverage chart reuses the existing exact food lookup instead of clearing subgroup, words and matching preference',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=riesling');try{
  await until(()=>!ui.$('#dishLookupJump').disabled&&!ui.$('#dishLookupJump').hidden);ui.click('#dishLookupJump');set(ui,'#dishServiceSelect','program:happy-hour-oysters');set(ui,'#dishLookupInput','raw','input');ui.$('#dishMatchesOnly').click();
  ui.click(reverse);assert.equal(ui.$('#searchInput').value,'happy hour menu');const url=ui.win.location.href;
  const button=ui.$(forward);assert.equal(button.dataset.action,'return-program-food-lookup');assert.match(button.textContent,/Return to.*oysters.*food lookup/i);
  ui.click(forward);assert.equal(ui.win.document.activeElement.id,'dishServiceSelect');assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour-oysters');assert.equal(ui.$('#dishLookupInput').value,'raw');assert.equal(ui.$('#dishMatchesOnly').checked,true);assert.equal(ui.win.location.href,url);
  ui.click('#dishLookup summary');await until(()=>!ui.$('#dishLookup').open&&button.dataset.action==='open-program-food-reference');assert.match(button.textContent,/Browse all.*\(13\)/);
  ui.click(forward);assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour');assert.equal(ui.$('#dishLookupInput').value,'');assert.equal(ui.$('#dishMatchesOnly').checked,false);
 }finally{ui.close();}
});
test('incompatible open local scope never receives a stale return; explicit browse still opens the actual advertised food program',async()=>{
 const ui=await mount('?q=fat%20tuesday%20drinks');try{
  await until(()=>!ui.$(forward).hidden);ui.click(forward);assert.equal(ui.$(forward).dataset.action,'return-program-food-lookup');
  set(ui,'#dishServiceSelect','Dinner');assert.equal(ui.$(forward).dataset.action,'open-program-food-reference');
  ui.click(forward);assert.equal(ui.$('#dishServiceSelect').value,'program:fat-tuesdays');assert.equal(ui.$(forward).dataset.action,'return-program-food-lookup');
 }finally{ui.close();}
});
