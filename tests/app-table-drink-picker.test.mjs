import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';

const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const route='?dish=roast-chicken', id='casa-san-matias-gran-reserva-extra-anejo';
const group='#tableDrinkPicker', field='#tableDrinkSelect', open='#tableDrinkOpen';
const cards=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults .table-pairing-open')].map(n=>n.dataset.drinkId);
const options=ui=>[...ui.$(field).options].map(n=>n.value).filter(Boolean);
function choose(ui,selector,value){const control=ui.$(selector);assert.ok(control,selector);control.focus();control.value=value;control.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
async function table(ui,second='cornbread'){ui.click('#tablePairingJump');await until(()=>ui.$('#tablePairingSelect').options.length>1);choose(ui,'#tablePairingSelect',second);}
const pending=ui=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true';

test('long shared deck has exact alphabetic roster independent of rendered cards; selection alone never navigates',async()=>{
 const ui=await mount(route);try{
  await table(ui);
  const exact=entries.filter(e=>!e.duplicateOf&&['roast-chicken','cornbread'].every(d=>e.pairings?.restaurant?.some(p=>p.dishId===d))).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id)).map(e=>e.id);
  assert.equal(exact.length,93);assert.equal(ui.$(group)?.hidden,false);
  assert.deepEqual(options(ui),exact);assert.equal(cards(ui).length,6);assert.ok(!cards(ui).includes(id));
  const base=ui.win.location.href;assert.equal(ui.$(open).disabled,true);
  choose(ui,field,id);assert.equal(ui.win.location.href,base);assert.equal(ui.$(open).disabled,false);assert.ok(pending(ui));
  ui.click(open);assert.equal(new URL(ui.win.location.href).searchParams.get('drink'),id);
  assert.match(ui.$('#profileService .service-secondary-pairing').textContent,/Famous Cornbread/);
  assert.equal(cards(ui).length,6);assert.equal(ui.$('#tablePairingSelect').value,'cornbread');
  ui.click('.profile-back');await until(()=>pending(ui)&&ui.win.document.activeElement===ui.$(open));
  assert.equal(ui.win.location.href,base);assert.equal(ui.$(field).value,id);assert.equal(cards(ui).length,6);
  assert.deepEqual(options(ui),exact);
 }finally{ui.close();}
});
test('short or changed pair has no stale picker and pending query cannot open previous choice',async()=>{
 const ui=await mount(route);try{
  await table(ui);choose(ui,field,id);const button=ui.$(open);
  const search=ui.$('#searchInput');search.value='Jim Beam Bonded';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$(group).hidden,true);assert.equal(button.disabled,true);
  button.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.ok(pending(ui));
  await until(()=>ui.$('#tablePairingCount').textContent.startsWith('1 reviewed'));
  assert.equal(ui.$(group).hidden,true);assert.deepEqual(options(ui),[]);assert.ok(pending(ui));
  search.value='';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>!ui.$(group).hidden);assert.equal(ui.$(field).value,'');
  choose(ui,field,id);choose(ui,'#tablePairingSelect','raw-oysters');
  assert.equal(ui.$(field).value,'');assert.equal(ui.$(open).disabled,true);
 }finally{ui.close();}
});
test('picker entry receives exact shared review scope and preserves the selected drink on return',async()=>{
 const ui=await mount(route);try{
  await table(ui);choose(ui,field,'jim-beam-bonded');ui.click(open);
  assert.match(ui.$('#profileService .service-secondary-pairing').textContent,/Famous Cornbread/);
  ui.click('#profileAdditionalExplore > summary');
  choose(ui,'#referenceExploreScope','roast-chicken|cornbread');
  assert.match(ui.$('#profileAdditionalExplore [data-note="apricot"][data-stage="Additional palate / texture"]').textContent,/3 profiles/);
  ui.click('#profileAdditionalExplore [data-note="apricot"][data-stage="Additional palate / texture"]');
  assert.equal(ui.$('#tablePairingCount').textContent,'3 reviewed profiles for both dishes in this selection.');
  ui.click('[data-action="return-pairing-profile"]');await until(()=>ui.win.document.activeElement.dataset.note==='apricot');
  ui.click('.profile-back');await until(()=>pending(ui)&&ui.win.document.activeElement===ui.$(open));
  assert.equal(ui.$(field).value,'jim-beam-bonded');assert.equal(cards(ui).length,6);
 }finally{ui.close();}
});
test('same-tab profile reload retains private picker context; copied public route lacks it',async()=>{
 let ui=await mount(route),base,source,snapshot;
 try{
  await table(ui);choose(ui,field,id);ui.click(open);source=ui.win.location.search;snapshot=structuredClone(ui.win.history.state);
  ui.click('.profile-back');await until(()=>pending(ui));base=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 ui=await mount(source,{configureSessionStorage(win){win.history.replaceState(base,'',route);win.history.pushState(snapshot,'',source);}});
 try{
  assert.ok(ui.$('#profileService .service-secondary-pairing'));
  ui.click('.profile-back');await until(()=>pending(ui)&&ui.win.document.activeElement===ui.$(open));
  assert.equal(ui.$(field).value,id);assert.equal(cards(ui).length,6);
 }finally{ui.close();}
 ui=await mount(source);try{assert.equal(ui.$('#profileService .service-secondary-pairing'),null);}finally{ui.close();}
});
test('specialized filtered picker opens matching independent source without broadening selection',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture');try{
  await table(ui);
  const roster=options(ui);assert.ok(roster.length>6);
  assert.ok(roster.every(id=>entries.find(e=>e.id===id).family==='Whiskey'));
  const original=ui.win.location.href;
  choose(ui,field,'jim-beam-bonded');ui.click(open);
  await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');
  assert.match(ui.$('#profileService .service-secondary-pairing').textContent,/Famous Cornbread/);
  assert.equal(new URL(ui.win.location.href).searchParams.get('tasting'),'1');
  ui.click('.profile-back');await until(()=>pending(ui)&&ui.win.document.activeElement===ui.$(open));
  assert.equal(ui.win.location.href,original);assert.deepEqual(options(ui),roster);assert.equal(cards(ui).length,6);
 }finally{ui.close();}
});
test('temporary optional food loss preserves exact private picker choice; no false secondary context before recovery',async()=>{
 let ui=await mount(route),base,source,snapshot;
 try{
  await table(ui);choose(ui,field,id);ui.click(open);source=ui.win.location.search;snapshot=structuredClone(ui.win.history.state);
  ui.click('.profile-back');await until(()=>pending(ui));base=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 let failure=true;
 ui=await mount(source,{configureSessionStorage(win){win.history.replaceState(base,'',route);win.history.pushState(snapshot,'',source);},
  fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{
  assert.ok(ui.$(group).hidden);assert.equal(ui.$(open).disabled,true);assert.equal(ui.$('#profileService .service-secondary-pairing'),null);
  failure=false;ui.$('[data-action="retry-food"]').click();await until(()=>ui.$('#profileService .service-secondary-pairing'));
  ui.click('.profile-back');await until(()=>pending(ui)&&ui.win.document.activeElement===ui.$(open));
  assert.equal(ui.$(field).value,id);assert.equal(cards(ui).length,6);
 }finally{ui.close();}
 const bad=structuredClone(snapshot);bad.voodoo.tablePairing.drink='jim-beam-bonded';
 ui=await mount(source,{initialHistory:bad});try{assert.equal(ui.$('#profileService .service-secondary-pairing'),null);}finally{ui.close();}
});
test('picker refuses fabricated option or selected field mismatch and retains focus through unchanged sort',async()=>{
 const ui=await mount(route);try{
  await table(ui);choose(ui,field,id);
  const select=ui.$(field),selectedOption=select.selectedOptions[0];const button=ui.$(open);
  choose(ui,'#sortSelect','name-desc');assert.equal(select.selectedOptions[0],selectedOption);assert.equal(select.value,id);const original=ui.win.location.href;
  select.value='jim-beam-bonded';button.click();assert.equal(ui.win.location.href,original);assert.ok(pending(ui));
  select.append(new ui.win.Option('Synthetic missing pair','stella'));select.value='stella';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(select.value,id);select.value='stella';button.click();assert.ok(pending(ui));
  select.value=id;ui.click(open);assert.equal(new URL(ui.win.location.href).searchParams.get('drink'),id);
 }finally{ui.close();}
});

test('when a pending query invalidates a focused picker, focus stays on a usable collection target',async()=>{
 const ui=await mount(route);try{
  await table(ui);choose(ui,field,id);ui.$(open).focus();
  const search=ui.$('#searchInput');search.value='Jim Beam Bonded';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$(group).hidden,true);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  assert.equal(ui.win.document.activeElement.disabled,undefined);
 }finally{ui.close();}
});
