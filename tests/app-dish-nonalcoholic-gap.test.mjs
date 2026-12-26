import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {strengthScope} from '../js/catalog.js';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const menuNA=data.filter(e=>!e.duplicateOf&&e.menu.status==='listed'&&strengthScope(e.strength)==='menu-nonalcoholic').map(e=>e.id).sort();
const action='[data-action="dish-browse-menu-nonalcoholic"]';
const actual=ui=>[...ui.$('#catalogDeck').querySelectorAll('[data-card-id]')].map(x=>x.dataset.cardId).sort();
test('no reviewed nonalcoholic pairing is explicit and gives an opt-in general menu browse with exact return',async()=>{
 const ui=await mount('?dish=braised-green-beans&family=Wine&q=Pinot');
 try{
  const before=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  const b=ui.$(action);assert.ok(b);assert.equal(b.textContent,'Browse non-alcoholic ('+menuNA.length+')');
  assert.match(ui.win.document.getElementById(b.getAttribute('aria-describedby')).textContent,/No reviewed non-alcoholic pairing.*clears dish and drink filters/i);
  assert.equal(ui.$('[data-action="dish-menu-nonalcoholic"]'),null);
  ui.click(action);assert.deepEqual(actual(ui),menuNA);assert.equal(ui.$('#dishSelect').value,'');
  assert.equal(ui.$('#strengthScopeSelect').value,'menu-nonalcoholic');assert.equal(ui.$('#searchInput').value,'');
  assert.equal(ui.$('#selectedDish').hidden,true);assert.equal(ui.win.document.activeElement.id,'resultCount');
  assert.equal(JSON.stringify(ui.win.localStorage),storage);
  const p=new URL(ui.win.location.href).searchParams;assert.equal(p.get('menu'),'listed');assert.equal(p.get('strength'),'menu-nonalcoholic');assert.equal(p.has('dish'),false);assert.equal(p.has('q'),false);assert.equal(p.has('family'),false);
  ui.win.history.back();await until(()=>ui.win.location.href===before&&ui.$('#dishSelect').value==='braised-green-beans');
  assert.equal(ui.$('#searchInput').value,'Pinot');assert.ok(ui.$(action));
 }finally{ui.close();}
});
test('exact dish suggestion remains primary and stale gap action cannot widen a different dish',async()=>{
 const ui=await mount('?dish=braised-green-beans');
 try{
  const b=ui.$(action);assert.ok(b);b.dataset.dish='wrong';b.click();assert.equal(ui.$('#dishSelect').value,'braised-green-beans');
  b.dataset.dish='braised-green-beans';
  const select=ui.$('#dishSelect');select.value='redfish';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$(action),null);assert.ok(ui.$('[data-action="dish-menu-nonalcoholic"]'));
  b.click();assert.equal(ui.$('#dishSelect').value,'redfish');
 }finally{ui.close();}
});
test('pending search stays on the dish history entry before broad nonalcoholic browse',async()=>{
 const ui=await mount('?dish=braised-green-beans&family=Wine');
 try{
  const field=ui.$('#searchInput');field.value='Pinot';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click(action);assert.deepEqual(actual(ui),menuNA);
  ui.win.history.back();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Pinot'&&ui.$('#dishSelect').value==='braised-green-beans');
  assert.equal(ui.$('#searchInput').value,'Pinot');assert.ok(ui.$(action));
 }finally{ui.close();}
});
