import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const field=ui=>ui.$('#tablePairingSearch');
const select=ui=>ui.$('#tablePairingSelect');
const options=ui=>[...select(ui).options].map(o=>o.value);
const query=(ui,value,composing=false)=>{const f=field(ui);assert.ok(f);f.value=value;f.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true,isComposing:composing}));};
const choose=(ui,id)=>{select(ui).value=id;select(ui).dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const shared=ui=>[...ui.win.document.querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId);
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>select(ui).options.length>1);};
test('second dish search narrows the exact menu options without changing drink filters or choosing a dish',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special&family=Water');try{
  await open(ui);assert.equal(options(ui).length,67);assert.equal(select(ui).value,'');
  const url=ui.win.location.href,prior=ui.$('#resultCount').textContent;
  query(ui,'red beans');assert.deepEqual(options(ui),['','red-beans-rice','redfish']);
  assert.match(ui.$('#tablePairingSearchCount').textContent,/2 matching dishes/);
  assert.match(select(ui).querySelector('optgroup').label,/soup.*salad.*side/i);
  assert.match(select(ui).querySelectorAll('optgroup')[1].label,/Other recorded dishes/);
  assert.equal(select(ui).value,'');assert.equal(ui.win.location.href,url);
  assert.equal(ui.$('#resultCount').textContent,prior);
  choose(ui,'red-beans-rice');assert.deepEqual(shared(ui),['san-pellegrino']);
  assert.equal(ui.win.location.href,url);assert.equal(field(ui).value,'red beans');
 }finally{ui.close();}
});
test('search with no matches retains the exact selected dish and shared result, and clear restores choices',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await open(ui);choose(ui,'oysters-rockefeller');const url=ui.win.location.href;
  query(ui,'synthetic no match');assert.deepEqual(options(ui),['','oysters-rockefeller']);
  assert.equal(select(ui).value,'oysters-rockefeller');assert.match(select(ui).querySelector('optgroup').label,/Current choice/);
  assert.match(ui.$('#tablePairingSearchCount').textContent,/0 matching dishes.*current choice retained/i);
  assert.deepEqual(shared(ui),['santa-margherita']);assert.equal(ui.win.location.href,url);
  ui.click('[data-action="table-pairing-search-clear"]');assert.equal(field(ui).value,'');
  assert.equal(options(ui).length,67);assert.equal(select(ui).value,'oysters-rockefeller');assert.equal(ui.win.document.activeElement,field(ui));
 }finally{ui.close();}
});
test('second dish search remains private in current history and resets when primary changes',async()=>{
 let ui=await mount('?dish=raw-oysters&family=Wine');let snapshot;
 try{
  await open(ui);query(ui,'Rockefeller');choose(ui,'oysters-rockefeller');const url=ui.win.location.href;
  assert.equal(new URL(url).searchParams.has('tablePairingSearch'),false);
  ui.click('.table-pairing-open[data-drink-id="santa-margherita"]');ui.click('.profile-back');
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(field(ui).value,'Rockefeller');assert.equal(select(ui).value,'oysters-rockefeller');snapshot=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 ui=await mount('?dish=raw-oysters&family=Wine',{initialHistory:snapshot});try{
  assert.equal(field(ui).value,'Rockefeller');assert.equal(select(ui).value,'oysters-rockefeller');
  const primary=ui.$('#dishSelect');primary.value='redfish';primary.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  await open(ui);assert.equal(field(ui).value,'');assert.equal(select(ui).value,'');assert.equal(options(ui).length,67);
 }finally{ui.close();}
});
test('composition and main drink debounce do not advertise stale secondary matches',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await open(ui);query(ui,'Rockefeller',true);assert.equal(options(ui).length,67);
  field(ui).dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true}));assert.ok(options(ui).includes('oysters-rockefeller'));assert.ok(options(ui).length<67);
  const main=ui.$('#searchInput');main.value='Kim Crawford';main.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(field(ui).disabled,true);assert.equal(ui.$('#tablePairingSearchCount').hidden,true);
  await until(()=>field(ui).disabled===false);assert.equal(field(ui).value,'Rockefeller');assert.match(ui.$('#tablePairingSearchCount').textContent,/matching dish/);
 }finally{ui.close();}
});
test('explicit table swap shows other dish pairings without recreating the shared context',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await open(ui);query(ui,'Rockefeller');choose(ui,'oysters-rockefeller');
  const swap=()=>ui.$('[data-action="table-pairing-swap"]');
  assert.ok(swap()&&!swap().hidden);assert.match(swap().textContent,/Oysters Rockefeller/);
  const before=ui.$('#resultCount').textContent,original=ui.win.location.href;
  assert.match(before,/3 profiles/);assert.deepEqual(shared(ui),['santa-margherita']);
  ui.click('[data-action="table-pairing-swap"]');
  assert.equal(ui.$('#dishSelect').value,'oysters-rockefeller');
  assert.equal(select(ui).value,'raw-oysters');assert.equal(field(ui).value,'');
  assert.match(ui.$('#resultCount').textContent,/2 profiles/);
  assert.deepEqual(shared(ui),['santa-margherita']);assert.equal(ui.win.document.activeElement,swap());
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'oysters-rockefeller');
  ui.click('.table-pairing-open[data-drink-id="santa-margherita"]');
  assert.match(ui.$('#profileService .service-secondary-pairing').textContent,/Second dish.*Raw Oysters/);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  ui.win.history.back();await until(()=>ui.win.location.href===original);
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(select(ui).value,'oysters-rockefeller');
  assert.equal(field(ui).value,'Rockefeller');assert.deepEqual(shared(ui),['santa-margherita']);
 }finally{ui.close();}
});
test('swap refuses pending main search and unreviewed second dish',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await open(ui);choose(ui,'oysters-rockefeller');
  const swap=()=>ui.$('[data-action="table-pairing-swap"]');
  assert.ok(swap()&&!swap().hidden);
  const main=ui.$('#searchInput');main.value='Kim Crawford';main.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true}));
  assert.equal(swap().hidden,true);swap().click();assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  await until(()=>select(ui).disabled===false);
  choose(ui,'braised-green-beans');assert.equal(swap().hidden,true);swap().click();
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.match(ui.$('#tablePairingCount').textContent,/has no reviewed drink suggestions/);
 }finally{ui.close();}
});
test('complementary group notice describes filtered choices accurately without losing prep caveat',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  await open(ui);choose(ui,'red-beans-rice');query(ui,'synthetic no match');
  const notice=ui.$('#tablePairingProgram').textContent;
  assert.doesNotMatch(notice,/grouped first/);
  assert.match(notice,/regular preparation, not the special/);
  assert.match(ui.$('#tablePairingSearchCount').textContent,/0 matching dishes.*retained/);
  assert.deepEqual(shared(ui),['san-pellegrino']);
 }finally{ui.close();}
});
test('swapping the lunch special and its ordinary side preserves exact special-preparation caution in both views',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  await open(ui);choose(ui,'red-beans-rice');
  ui.click('[data-action="table-pairing-swap"]');
  assert.equal(ui.$('#dishSelect').value,'red-beans-rice');assert.equal(select(ui).value,'fried-chicken-lunch-special');
  assert.equal(ui.$('#tablePairingProgram').hidden,false);
  assert.match(ui.$('#tablePairingProgram').textContent,/regular preparation, not the special/);
  assert.deepEqual(shared(ui),['san-pellegrino']);
  ui.click('.table-pairing-open[data-drink-id="san-pellegrino"]');
  assert.match(ui.$('#profileService .service-secondary-pairing').textContent,/regular preparation, not the special/);
 }finally{ui.close();}
});
test('swap preserves Saved and query scope and rejects stale exact identity',async()=>{
 const key='nightcap:v2:favorites',stored=['aqua-panna','santa-margherita'];
 const ui=await mount('?dish=raw-oysters&scope=favorites&q=Santa',{storage:{[key]:stored}});try{
  await open(ui);choose(ui,'oysters-rockefeller');
  const swap=ui.$('[data-action="table-pairing-swap"]');assert.equal(swap.hidden,false);
  swap.dataset.secondary='redfish';swap.click();assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  swap.dataset.secondary='oysters-rockefeller';swap.click();
  assert.equal(ui.$('#dishSelect').value,'oysters-rockefeller');assert.equal(select(ui).value,'raw-oysters');
  assert.deepEqual(shared(ui),['santa-margherita']);
  const url=new URL(ui.win.location.href);assert.equal(url.searchParams.get('scope'),'favorites');assert.equal(url.searchParams.get('q'),'Santa');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),stored);
 }finally{ui.close();}
});
