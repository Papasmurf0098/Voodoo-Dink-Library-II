import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';

const route='?dish=roast-chicken&family=Whiskey&q=Jim+Beam+Bonded';
const profile='#profileAdditionalExplore',scope='#referenceExploreScope';
const word=profile+' [data-action="browse-reference-note"][data-stage="Additional palate / texture"][data-note="apricot"]';
const back='[data-action="return-pairing-profile"]',pair='roast-chicken|cornbread';
const roster=['ichiros-malt-grain-world-blended-whisky','jim-beam-bonded','van-winkle-special-reserve-12-year-lot-b'];
const pairIds=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults .table-pairing-open')].map(e=>e.dataset.drinkId).sort();
function choose(ui,selector,value){const control=ui.$(selector);assert.ok(control);control.focus();control.value=value;control.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
async function openShared(ui){
 ui.click('#tablePairingJump');await until(()=>ui.$('#tablePairingSelect').options.length>1);
 choose(ui,'#tablePairingSelect','cornbread');
 ui.click('.table-pairing-open[data-drink-id="jim-beam-bonded"]');
 await until(()=>ui.$(profile));ui.click(profile+' > summary');
}
test('shared profile offers exact three-note scope, lands on shared results and restores its source',async()=>{
 const ui=await mount(route);
 try{
  await openShared(ui);const original=ui.win.location.href;
  assert.ok(ui.$(scope+' option[value="'+pair+'"]'));
  assert.match(ui.$(word).textContent,/8 profiles/);
  choose(ui,scope,'roast-chicken');assert.match(ui.$(word).textContent,/6 profiles/);
  choose(ui,scope,pair);assert.match(ui.$(word).textContent,/3 profiles/);
  assert.match(ui.$(word).getAttribute('aria-label'),/Brick Oven Roasted Chicken.*Famous Cornbread/);
  ui.$('.profile-scroll').scrollTop=456;ui.click(word);
  assert.equal(ui.$('#resultCount').textContent,'6 profiles');
  assert.equal(ui.$('#tablePairingSelect').value,'cornbread');
  assert.deepEqual(pairIds(ui),roster);
  assert.equal(ui.$('#tablePairingCount').textContent,'3 reviewed profiles for both dishes in this selection.');
  assert.equal(ui.$('#tablePairingResultsTitle').textContent,'3 shared review matches');
  assert.equal(ui.win.document.activeElement.id,'tablePairingResultsTitle');
  assert.match(ui.$('#tableReferenceScopeNote').textContent,/first dish/);
  assert.equal(ui.$(back).hidden,false);assert.equal(ui.$(back).parentElement.id,'tablePairingResultsNavigation');
  assert.equal(new URL(ui.win.location.href).searchParams.has('dish2'),false);
  ui.click('.table-pairing-open[data-drink-id="ichiros-malt-grain-world-blended-whisky"]');
  await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  ui.click(back);await until(()=>ui.win.document.activeElement.dataset.note==='apricot');
  assert.equal(ui.$(scope).value,pair);assert.equal(ui.$(profile).open,true);
  assert.equal(ui.$('.profile-scroll').scrollTop,456);assert.equal(ui.win.location.href,original);
  ui.click('.profile-back');await until(()=>ui.win.document.activeElement?.matches('.table-pairing-open'));
  assert.equal(ui.$('#tablePairingSelect').value,'cornbread');
 }finally{ui.close();}
});
test('ordinary profile and changed second dish cannot expose the exact two-dish return',async()=>{
 const ui=await mount(route);
 try{
  ui.click('#tablePairingJump');choose(ui,'#tablePairingSelect','cornbread');
  ui.click('.card-open[data-drink-id="jim-beam-bonded"]');
  assert.equal(ui.$(scope+' option[value="'+pair+'"]'),null);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  ui.click('.table-pairing-open[data-drink-id="jim-beam-bonded"]');ui.click(profile+' > summary');
  choose(ui,scope,pair);
  const btn=ui.$(word),original=ui.win.location.href;
  btn.dataset.referenceDish='roast-chicken|raw-oysters';btn.click();assert.equal(ui.win.location.href,original);
  btn.dataset.referenceDish=pair;ui.click(word);assert.equal(ui.$(back).hidden,false);
  choose(ui,'#tablePairingSelect','raw-oysters');
  assert.equal(ui.$(back).hidden,true);assert.equal(ui.$('#tableReferenceScopeNote').hidden,true);
  assert.equal(ui.$('#tablePairingResultsTitle').textContent,'Shared drinks');
 }finally{ui.close();}
});
test('same-tab shared detour returns through optional food recovery without a stale control',async()=>{
 const original=await mount(route);let from,to,source,target;
 try{
  await openShared(original);choose(original,scope,pair);source=original.win.location.search;
  original.click(word);to=structuredClone(original.win.history.state);target=original.win.location.search;
  original.click(back);await until(()=>original.win.document.activeElement.dataset.note==='apricot');
  original.win.dispatchEvent(new original.win.Event('pagehide'));from=structuredClone(original.win.history.state);
 }finally{original.close();}
 let failure=true;
 const ui=await mount(target,{
  configureSessionStorage(win){win.history.replaceState(from,'',source);win.history.pushState(to,'',target);},
  fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))
 });
 try{
  assert.equal(ui.$(back).hidden,true);failure=false;
  ui.$('[data-action="retry-food"]').click();await until(()=>!ui.$(back).hidden);
  assert.equal(ui.$('#tablePairingSelect').value,'cornbread');assert.deepEqual(pairIds(ui),roster);
  assert.equal(ui.$(back).parentElement.id,'tablePairingResultsNavigation');
  ui.click(back);await until(()=>ui.win.document.activeElement.dataset.note==='apricot');
  assert.equal(ui.$(scope).value,pair);
 }finally{ui.close();}
});

test('reloading the shared source during food failure restores exact scope without stealing deliberate focus',async()=>{
 const first=await mount(route);let base,source,saved;
 try{
  await openShared(first);choose(first,scope,pair);
  first.$(word).focus();first.win.dispatchEvent(new first.win.Event('pagehide'));
  saved=structuredClone(first.win.history.state);source=first.win.location.search;
  first.click('.profile-back');await until(()=>first.$('#profileLayer').getAttribute('aria-hidden')==='true');
  base=structuredClone(first.win.history.state);
 }finally{first.close();}
 let failure=true;
 const ui=await mount(source,{
  configureSessionStorage(win){win.history.replaceState(base,'',route);win.history.pushState(saved,'',source);},
  fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))
 });
 try{
  assert.equal(ui.$(scope),null);await until(()=>ui.win.document.activeElement.matches('.profile-back'));
  const link=ui.$('#profileIndependentTasting a');link.focus();failure=false;
  ui.$('[data-action="retry-food"]').click();await until(()=>ui.$(scope));
  assert.equal(ui.$(scope).value,pair);assert.match(ui.$(word).textContent,/3 profiles/);
  assert.equal(ui.win.document.activeElement,link);
 }finally{ui.close();}
});

test('a copied standalone table-source checkpoint cannot expose a two-dish shortcut',async()=>{
 const first=await mount(route);let saved,source;
 try{
  await openShared(first);choose(first,scope,pair);
  first.win.dispatchEvent(new first.win.Event('pagehide'));saved=structuredClone(first.win.history.state);source=first.win.location.search;
 }finally{first.close();}
 const ui=await mount(source,{initialHistory:saved});
 try{
  assert.equal(ui.win.history.length,1);
  assert.equal(ui.$(scope+' option[value="'+pair+'"]'),null);
  assert.equal(ui.$(scope).value,'');
 }finally{ui.close();}
});

test('malformed conflicting history markers never expose a shared return or interrupt collection rendering',async()=>{
 const original=await mount(route);let from,to,source,target;
 try{
  await openShared(original);choose(original,scope,pair);source=original.win.location.search;
  original.click(word);to=structuredClone(original.win.history.state);target=original.win.location.search;
  original.click(back);await until(()=>original.win.document.activeElement.dataset.note==='apricot');
  original.win.dispatchEvent(new original.win.Event('pagehide'));from=structuredClone(original.win.history.state);
 }finally{original.close();}
 to.voodoo.referenceExploreReturn.key='stale-source';
 to.voodoo.pairingReturn={id:'black-magic-lemonade',dish:'roast-chicken'};
 const ui=await mount(target,{configureSessionStorage(win){win.history.replaceState(from,'',source);win.history.pushState(to,'',target);}});
 try{
  assert.equal(ui.$('#resultCount').textContent,'6 profiles');
  assert.deepEqual(pairIds(ui),roster);
  assert.equal(ui.$(back).hidden,true);assert.equal(ui.$('#tableReferenceScopeNote').hidden,true);
  assert.equal(ui.$('#tablePairingResultsTitle').textContent,'Shared drinks');
 }finally{ui.close();}
});
