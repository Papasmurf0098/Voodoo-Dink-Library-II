import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {strengthScope} from '../js/catalog.js';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const eligible=id=>data.filter(e=>!e.duplicateOf&&e.menu.status==='listed'&&strengthScope(e.strength)==='menu-nonalcoholic'&&e.pairings.restaurant.some(p=>p.dishId===id)).map(e=>e.id).sort();
const action='[data-action="dish-menu-nonalcoholic"]';
const chosen=ui=>[...ui.$('#catalogDeck').querySelectorAll('[data-card-id]')].map(x=>x.dataset.cardId).sort();
test('selected dish offers exact listed nonalcoholic count and explicit clearing of other drink filters',async()=>{
 const ui=await mount('?dish=redfish&family=Wine&q=Kim+Crawford');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  const button=ui.$(action);assert.ok(button);assert.equal(button.textContent,'Non-alcoholic (1)');assert.equal(button.getAttribute('aria-label'),'Non-alcoholic (1) · show options');const helper=ui.win.document.getElementById(button.getAttribute('aria-describedby'));assert.ok(helper);assert.match(helper.textContent,/Menu-listed.*clears other drink filters/i);
  const storage=JSON.stringify(ui.win.localStorage),url=ui.win.location.href;
  ui.click('#selectedDish .dish-menu-links summary');assert.equal(ui.$('#selectedDish .dish-menu-links').open,true);
  ui.click(action);assert.deepEqual(chosen(ui),eligible('redfish'));assert.equal(ui.$('#strengthScopeSelect').value,'menu-nonalcoholic');
  assert.equal(ui.$('#dishSelect').value,'redfish');assert.equal(ui.$('#searchInput').value,'');assert.equal(ui.$('#selectedDish .dish-menu-links').open,true);
  assert.equal(ui.win.document.activeElement.id,'resultCount');assert.equal(JSON.stringify(ui.win.localStorage),storage);
  const p=new URL(ui.win.location.href).searchParams;assert.equal(p.get('dish'),'redfish');assert.equal(p.get('strength'),'menu-nonalcoholic');assert.equal(p.get('menu'),'listed');assert.equal(p.has('q'),false);assert.equal(p.has('family'),false);
  ui.win.history.back();await until(()=>ui.win.location.href===url);assert.equal(ui.$('#searchInput').value,'Kim Crawford');
 }finally{ui.close();}
});
test('shortcut includes both menu mocktail and explicit 0-percent drink families and hides for a genuine gap',async()=>{
 const mixed=['etouffee','jambalaya','crawfish-benedict'].find(id=>eligible(id).some(e=>data.find(x=>x.id===e).family==='Mocktail')&&eligible(id).some(e=>data.find(x=>x.id===e).family!=='Mocktail'));
 assert.ok(mixed);
 const ui=await mount('?dish='+mixed);
 try{
  assert.ok(ui.$(action));assert.equal(ui.$(action).textContent,'Non-alcoholic ('+eligible(mixed).length+')');assert.equal(ui.$(action).getAttribute('aria-label'),'Non-alcoholic ('+eligible(mixed).length+') · show options');
  const old=ui.$(action);ui.click(action);assert.deepEqual(chosen(ui),eligible(mixed));
  const select=ui.$('#dishSelect');select.value='braised-green-beans';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$(action),null);old.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$('#dishSelect').value,'braised-green-beans');
 }finally{ui.close();}
});
test('a pending search is committed to the previous route before the explicit shortcut and can be recovered',async()=>{
 const ui=await mount('?dish=redfish&family=Wine');
 try{
  const field=ui.$('#searchInput');field.value='Kim Crawford';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click(action);assert.deepEqual(chosen(ui),eligible('redfish'));
  ui.win.history.back();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Kim Crawford');
  assert.equal(ui.$('#searchInput').value,'Kim Crawford');assert.equal(ui.$('#resultCount').textContent,'1 profile');
 }finally{ui.close();}
});
test('new control remains a scaled wrapping touch target with an explicit qualification',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 assert.match(css,/\.selected-dish \.dish-nonalcoholic-action\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*font-size:\s*\.875rem[^}]*white-space:\s*normal[^}]*overflow-wrap:\s*anywhere/);
});

test('compact control splits the long visual label into short action and associated scope text',async()=>{
 const ui=await mount('?dish=etouffee&family=Wine');try{const b=ui.$(action);assert.equal(b.textContent,'Non-alcoholic (2)');assert.equal(b.textContent.length,17);const group=b.closest('.dish-nonalcoholic-shortcut');assert.ok(group);assert.equal(group.querySelectorAll('button').length,1);const described=ui.win.document.getElementById(b.getAttribute('aria-describedby'));assert.equal(described.textContent,'Menu-listed · clears other drink filters');assert.equal(group.contains(described),true);assert.equal(ui.win.document.querySelectorAll('#dish-nonalcoholic-scope').length,1);ui.click(action);assert.deepEqual(chosen(ui),eligible('etouffee'));assert.equal(ui.$(action),b);assert.equal(ui.win.document.activeElement.id,'resultCount');}finally{ui.close();}
});
