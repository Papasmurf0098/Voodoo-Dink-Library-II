import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const back='#programSearchReturn';
function choose(ui,query){ui.click('#filterToggle');ui.click('#programReferenceChooser summary');const select=ui.$('#programReferenceSelect');select.value=query;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));ui.click('#programReferenceOpen');}
test('explicit program selection offers an in-app previous search return with filters and history intact',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=riesling');try{
  const origin=ui.win.location.href;choose(ui,'happy hour menu');assert.equal(ui.$(back).hidden,false);assert.equal(ui.$(back).disabled,false);
  assert.equal(ui.$('#searchInput').value,'happy hour menu');const len=ui.win.history.length;
  ui.click(back);await until(()=>ui.win.location.href===origin);assert.equal(ui.$('#searchInput').value,'riesling');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.history.length,len);assert.equal(ui.$(back).hidden,true);
  await until(()=>ui.win.document.activeElement.id==='filterToggle');
 }finally{ui.close();}
});
test('direct URL, manual filter change and pending query never offer a misleading previous search return',async()=>{
 let ui=await mount('?q=happy%20hour%20menu');try{assert.equal(ui.$(back).hidden,true);assert.equal(ui.$(back).disabled,true);}finally{ui.close();}
 ui=await mount('?family=Wine&q=riesling');try{
  choose(ui,'happy hour menu');assert.equal(ui.$(back).hidden,false);
  const f=ui.$('#searchInput');f.value='Cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$(back).click();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Cabernet');assert.equal(ui.$(back).hidden,true);
  choose(ui,'fat tuesday drinks');assert.equal(ui.$(back).hidden,false);ui.click('#filterToggle');const sort=ui.$('#sortSelect');sort.value='name-desc';sort.dispatchEvent(new ui.win.Event('change',{bubbles:true}));await until(()=>new URL(ui.win.location.href).searchParams.get('sort')==='name-desc');assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
test('group study hides previous search return and pausing restores exact marker',async()=>{
 const ui=await mount('?family=Wine&q=riesling');try{choose(ui,'happy hour menu');ui.click('[data-action="study-start-price"]');assert.equal(ui.$('#dailyDrinkReference').hidden,true);assert.equal(ui.$(back).hidden,true);ui.click('[data-action="study-exit"]');assert.equal(ui.$(back).hidden,false);}finally{ui.close();}
});
test('food-first chart detour restores drink words without resetting local menu lookup',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=riesling');try{
  await until(()=>!ui.$('#dishLookupJump').disabled&&!ui.$('#dishLookupJump').hidden);ui.click('#dishLookupJump');
  const service=ui.$('#dishServiceSelect');service.value='program:happy-hour-oysters';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  const local=ui.$('#dishLookupInput');local.value='oysters';local.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  const origin=ui.win.location.href;ui.click('#programFoodReferenceBack');assert.equal(ui.$(back).hidden,false);
  ui.click(back);await until(()=>ui.win.location.href===origin);assert.equal(ui.$('#searchInput').value,'riesling');assert.equal(local.value,'oysters');assert.equal(service.value,'program:happy-hour-oysters');await until(()=>ui.win.document.activeElement.id==='dishServiceSelect');
 }finally{ui.close();}
});
test('venue weekday action gets the same return, while a forged cross-origin marker cannot navigate',async()=>{
 const ui=await mount('?family=Wine&q=riesling');try{
  const Real=ui.win.Date;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:['2026-12-23T17:00:00Z']));}};
  ui.click('#filterToggle');ui.click('#programReferenceChooser summary');ui.click('#programReferenceDay');assert.equal(ui.$(back).hidden,false);
  const snapshot=structuredClone(ui.win.history.state);snapshot.voodoo.programSearchReturn.originRoute='https://other.example/library/?family=Wine&q=riesling';
  ui.win.history.replaceState(snapshot,'');const current=ui.win.location.href;ui.$(back).click();assert.equal(ui.win.location.href,current);
 }finally{ui.close();}
});
