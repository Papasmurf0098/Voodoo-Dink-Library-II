import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until,pause} from './app-fixture.mjs';
const food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes;
const group='#tableSecondRegularOptions';
const box=group+' .dish-regular-options';
const summary=box+' summary';
const select=ui=>ui.$('#tablePairingSelect');
const open=async ui=>{ui.click('#tablePairing > summary');await until(()=>select(ui).options.length>1);};
const choose=(ui,id)=>{select(ui).value=id;select(ui).dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const secondQuery=(ui,value)=>{const f=ui.$('#tablePairingSearch');f.value=value;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const mainQuery=(ui,value)=>{const f=ui.$('#searchInput');f.value=value;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const cards=ui=>[...ui.$('#tablePairingResults').querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId);
const state=ui=>ui.win.history.state.voodoo.tablePairing;
const expanded=async ui=>{ui.click(summary);await until(()=>ui.$(box).open&&state(ui)?.regularOptionsOpen===select(ui).value);};
test('exact second regular options visible even when no reviewed shared suggestion; first dish remains separate',async()=>{
 const ui=await mount('?dish=caesar&family=Wine');
 try{
  await open(ui);const url=ui.win.location.href,first=ui.$('#selectedDish .dish-regular-options').textContent;
  choose(ui,'roast-chicken');assert.match(ui.$('#tablePairingCount').textContent,/No shared reviewed pairings in the full library/);
  assert.equal(ui.$(group).hidden,false);assert.equal(ui.$(box).open,false);
  assert.match(ui.$(summary).textContent,/Second dish.*Brick Oven Roasted Chicken.*Regular Lunch.*Dinner options/is);
  await expanded(ui);const text=ui.$(box).textContent;
  assert.match(text,/Shrimp.*Crab cake.*High Life \(shrimp and crab cake\)/is);
  assert.match(text,/not confirmed for specials/i);assert.match(text,/prices not stated/i);
  assert.match(text,/not.*recalculat.*add-ons/i);
  assert.match(text,/2026-12-26/);assert.equal(ui.$(box+' a').getAttribute('href'),'https://voodoobayou.com/menu/');
  assert.doesNotMatch(text,/\$/);assert.equal(ui.$('#selectedDish .dish-regular-options').textContent,first);
  assert.doesNotMatch(first,/High Life/);assert.equal(ui.win.location.href,url);
  assert.equal(ui.win.localStorage.length,0);assert.equal(ui.$('#tablePairingResults .dish-regular-options'),null);
 }finally{ui.close();}
});
test('all six exact regular choices and requests are retained, other second dishes have no stale disclosure',async()=>{
 const ui=await mount('?dish=raw-oysters');try{
  await open(ui);
  for(const dish of food.filter(d=>d.regularOptions)){
   choose(ui,dish.id);assert.equal(ui.$(group).hidden,false);assert.equal(ui.$(box).open,false);
   assert.ok(ui.$(summary).textContent.includes(dish.name));
   const text=ui.$(box).textContent;
   assert.ok(text.includes(dish.regularOptions.addOns.join(' · ')));
   if(dish.regularOptions.request)assert.ok(text.includes(dish.regularOptions.request));
   assert.match(text,/not confirmed for specials/);
   await expanded(ui);
  }
  choose(ui,'cornbread');assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);assert.notEqual(state(ui)?.regularOptionsOpen,'roasted-peach-salad');
  choose(ui,'mushroom');assert.equal(ui.$(box).open,false);assert.match(ui.$(box).textContent,/omit both Grana Padano and herb butter.*not a dietary or allergen guarantee/is);
 }finally{ui.close();}
});
test('pinned second dish, main-query debounce, and pagination preserve exact open node and reasons',async()=>{
 const ui=await mount('?dish=cornbread&family=Whiskey');
 try{
  await open(ui);choose(ui,'roast-chicken');assert.equal(cards(ui).length,6);await expanded(ui);
  const original=ui.$(box),link=ui.$(box+' a'),before=cards(ui);
  secondQuery(ui,'synthetic no match');assert.equal(select(ui).value,'roast-chicken');assert.match(ui.$('#tablePairingSearchCount').textContent,/current choice retained/);
  assert.equal(ui.$(box),original);assert.equal(original.open,true);assert.deepEqual(cards(ui),before);
  link.focus();ui.win.dispatchEvent(new ui.win.Event('storage'));assert.equal(ui.$(box),original);assert.equal(ui.win.document.activeElement,link);
  ui.click('[data-action="table-pairing-more"]');assert.equal(cards(ui).length,12);assert.equal(ui.$(box),original);assert.equal(original.open,true);
  const sort=ui.$('#sortSelect');sort.value='name-desc';sort.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(box),original);assert.equal(original.open,true);
  mainQuery(ui,'Jim Beam Bonded');await until(()=>!select(ui).disabled);assert.equal(ui.$(box),original);assert.equal(original.open,true);
  assert.deepEqual(cards(ui),['jim-beam-bonded']);
  assert.equal(state(ui).regularOptionsOpen,'roast-chicken');
 }finally{ui.close();}
});
test('open scope survives same-tab reload only for the exact ordered pair, not copied public links',async()=>{
 const route='?dish=caesar&family=Wine';let snapshot;let ui=await mount(route);
 try{await open(ui);choose(ui,'roast-chicken');await expanded(ui);snapshot=structuredClone(ui.win.history.state);assert.equal(snapshot.voodoo.tablePairing.regularOptionsOpen,'roast-chicken');}
 finally{ui.close();}
 ui=await mount(route,{initialHistory:snapshot});try{assert.equal(ui.$(box).open,true);assert.equal(select(ui).value,'roast-chicken');assert.equal(ui.win.document.activeElement,ui.win.document.body);}finally{ui.close();}
 const wrong=structuredClone(snapshot);wrong.voodoo.tablePairing.regularOptionsOpen='mushroom';
 ui=await mount(route,{initialHistory:wrong});try{assert.equal(ui.$(box).open,false);}finally{ui.close();}
 ui=await mount(route);try{assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);}finally{ui.close();}
});
test('shared profile navigation and exact Back preserve the open second context, not a new route field',async()=>{
 const route='?family=Whiskey&dish=cornbread';const ui=await mount(route);
 try{await open(ui);choose(ui,'roast-chicken');await expanded(ui);
  const id=cards(ui)[0],card='[data-drink-id="'+id+'"].table-pairing-open';
  ui.click(card);assert.match(ui.$('#profileService .service-secondary-pairing').textContent,/Brick Oven Roasted Chicken/);
  assert.doesNotMatch(ui.win.location.search,/regularOptionsOpen/);ui.click('.profile-back');
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$(card));
  assert.equal(ui.$(box).open,true);assert.equal(select(ui).value,'roast-chicken');
  assert.equal(ui.win.location.search,route);
 }finally{ui.close();}
});
test('closed table suspends context, clear and swap reset; no stale old option remains',async()=>{
 const ui=await mount('?dish=caesar&family=Wine');try{
  await open(ui);choose(ui,'roast-chicken');await expanded(ui);
  ui.click('#tablePairing > summary');await until(()=>ui.$(group).hidden);assert.equal(ui.$(box),null);
  await open(ui);assert.equal(ui.$(box).open,true);
  ui.click('[data-action="table-pairing-clear"]');assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);
  choose(ui,'roast-chicken');assert.equal(ui.$(box).open,false);await expanded(ui);
  ui.click('[data-action="table-pairing-swap"]');
  assert.equal(ui.$('#dishSelect').value,'roast-chicken');assert.equal(select(ui).value,'caesar');assert.equal(ui.$(box).open,false);
  assert.match(ui.$(summary).textContent,/Caesar Salad/);assert.doesNotMatch(ui.$(box).textContent,/High Life/);
  assert.match(ui.$('#selectedDish .dish-regular-options').textContent,/High Life/);
 }finally{ui.close();}
});
test('optional menu recovery hides private restored option content until the exact dish is available',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve;});
 const history={voodoo:{tablePairing:{primary:'caesar',second:'roast-chicken',open:true,visible:6,regularOptionsOpen:'roast-chicken'}}};
 const ui=await mount('?dish=caesar&family=Wine',{initialHistory:history,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$('#tablePairing').hidden,true);assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
  await until(()=>!ui.$(group).hidden&&ui.$(box)?.open);
  assert.equal(select(ui).value,'roast-chicken');assert.match(ui.$(box).textContent,/High Life/);
 }finally{ui.close();}
});
test('detached toggle cannot commit an older option or steal focus from a different second choice',async()=>{
 const ui=await mount('?dish=caesar&family=Wine');try{
  await open(ui);choose(ui,'roast-chicken');await expanded(ui);
  const old=ui.$(box);ui.$(box+' a').focus();choose(ui,'mushroom');
  assert.equal(ui.win.document.activeElement,select(ui));assert.equal(ui.$(box).open,false);assert.equal(old.isConnected,false);
  old.dispatchEvent(new ui.win.Event('toggle',{bubbles:true}));await pause();
  assert.notEqual(state(ui).regularOptionsOpen,'roast-chicken');assert.equal(ui.$(box).open,false);await expanded(ui);
  assert.equal(state(ui).regularOptionsOpen,'mushroom');
 }finally{ui.close();}
});

test('native disclosure opening survives an immediate unrelated collection redraw before its toggle event',async()=>{
 const ui=await mount('?family=Wine&dish=caesar');
 try{
  await open(ui);choose(ui,'roast-chicken');const original=ui.$(box);
  ui.click(summary);assert.equal(original.open,true);
  ui.win.dispatchEvent(new ui.win.Event('storage'));
  assert.equal(ui.$(box),original);assert.equal(original.open,true);assert.equal(ui.win.document.activeElement,ui.$(summary));
  await until(()=>state(ui).regularOptionsOpen==='roast-chicken');
  ui.click(summary);ui.win.dispatchEvent(new ui.win.Event('storage'));
  assert.equal(original.open,false);await until(()=>!state(ui).regularOptionsOpen);
 }finally{ui.close();}
});

test('table practice suspends second menu context and restores it without changing the ordered pair',async()=>{
 const ui=await mount('?family=Whiskey&dish=cornbread');
 try{
  await open(ui);choose(ui,'roast-chicken');await expanded(ui);
  const button='[data-action="study-start-table-pairing"]';assert.equal(ui.$(button).disabled,false);
  ui.click(button);assert.equal(ui.$('#tablePairing').hidden,true);assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);
  ui.click('[data-action="study-exit"]');assert.equal(ui.$('#tablePairing').hidden,false);assert.equal(select(ui).value,'roast-chicken');
  assert.equal(ui.$(box).open,true);assert.equal(ui.win.document.activeElement,ui.$(button));
 }finally{ui.close();}
});
