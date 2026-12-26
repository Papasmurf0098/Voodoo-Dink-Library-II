import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {strengthScope} from '../js/catalog.js';
import {pairingGuidance} from '../js/pairing-guidance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const scope='?menu=listed&strength=menu-nonalcoholic&dish=';
const panel='#tablePairingSeparateNonalcoholic';
const content='#tableSeparateOptions';
const select=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const input=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);};
const options=id=>entries.filter(e=>!e.duplicateOf&&e.menu.status==='listed'&&strengthScope(e.strength)==='menu-nonalcoholic'&&e.pairings.restaurant.some(p=>p.dishId===id));
const verifyGroup=(ui,id)=>{
 const group=ui.$(content+' [data-separate-dish="'+id+'"]');assert.ok(group,id);
 const rows=[...group.querySelectorAll('[data-separate-drink]')];
 assert.deepEqual(rows.map(x=>x.dataset.separateDrink).sort(),options(id).map(e=>e.id).sort());
 for(const row of rows){
  const e=entries.find(x=>x.id===row.dataset.separateDrink),p=e.pairings.restaurant.find(x=>x.dishId===id);
  assert.ok(row.textContent.includes(e.name));assert.ok(row.textContent.includes(p.reason));
  for(const note of pairingGuidance(e,p))assert.ok(row.textContent.includes(note),note);
 }
};
test('when no shared NA option exists, separate exact dish choices can be read without widening filters or swapping',async()=>{
 const ui=await mount(scope+'roast-chicken');
 try{
  assert.equal(ui.$(panel).hidden,true);await open(ui);select(ui,'#tablePairingSelect','waffles');
  assert.equal(ui.$(panel).hidden,false);assert.equal(ui.$(panel).open,false);
  assert.equal(ui.$(panel+' summary').textContent,'Separate non-alcoholic options (1 + 1)');
  assert.match(ui.$('#tableSeparateScope').textContent,/no reviewed menu-listed non-alcoholic suggestion for both/i);
  assert.match(ui.$('#tableSeparateScope').textContent,/not.*suitab|not.*impossible/i);
  const prior=ui.win.location.href,stored=JSON.stringify(ui.win.localStorage);const main=ui.$('#resultCount').textContent;
  assert.match(ui.$('#tablePairingCount').textContent,/49 in the full library/);
  ui.click(panel+' summary');assert.equal(ui.$(panel).open,true);
  verifyGroup(ui,'roast-chicken');verifyGroup(ui,'waffles');assert.equal(ui.$(content+' [data-separate-dish="roast-chicken"] [data-separate-drink]').dataset.separateDrink,'blackberry-lemonade');
  assert.equal(ui.$(content+' [data-separate-dish="waffles"] [data-separate-drink]').dataset.separateDrink,'abita-root-beer');
  assert.equal(ui.win.location.href,prior);assert.equal(ui.$('#resultCount').textContent,main);assert.equal(JSON.stringify(ui.win.localStorage),stored);
  assert.equal(ui.$('#strengthScopeSelect').value,'menu-nonalcoholic');assert.equal(ui.$('#tablePairingResults').hidden,true);
  assert.match(ui.$('[data-action="table-pairing-browse-all"]').textContent,/49 shared/);
  ui.click('[data-action="table-pairing-swap"]');assert.equal(ui.$('#dishSelect').value,'waffles');assert.equal(ui.$('#tablePairingSelect').value,'roast-chicken');assert.equal(ui.$(panel).hidden,false);assert.equal(ui.$(panel).open,false);
  ui.click(panel+' summary');assert.equal(ui.$(content+' [data-separate-dish]').dataset.separateDish,'waffles');verifyGroup(ui,'waffles');verifyGroup(ui,'roast-chicken');
 }finally{ui.close();}
});
test('all exact individual choices are retained for a larger no-overlap pair and stale disclosure is cleared',async()=>{
 const ui=await mount(scope+'burger');
 try{
  await open(ui);select(ui,'#tablePairingSelect','ribeye');assert.equal(ui.$(panel+' summary').textContent,'Separate non-alcoholic options (6 + 1)');ui.click(panel+' summary');verifyGroup(ui,'burger');verifyGroup(ui,'ribeye');
  input(ui,'#searchInput','iced tea');assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$(panel).open,false);assert.equal(ui.$(content).textContent,'');
  await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='iced tea'&&ui.$('#resultCount').textContent==='2 profiles');assert.deepEqual([...ui.win.document.querySelectorAll('#catalogDeck [data-card-id]')].map(e=>e.dataset.cardId).sort(),['iced-tea','southern-sweet-tea']);assert.equal(ui.$(panel).hidden,true);
  input(ui,'#searchInput','');await until(()=>ui.$(panel).hidden===false);assert.equal(ui.$(panel).open,false);
  select(ui,'#tablePairingSelect','gator');assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$(content).textContent,'');
  select(ui,'#tablePairingSelect','braised-green-beans');assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$(content).textContent,'');
  select(ui,'#tablePairingSelect','ribeye');assert.equal(ui.$(panel).hidden,false);ui.click('#tablePairing summary');await until(()=>ui.$(panel).hidden===true);assert.equal(ui.$(content).textContent,'');
 }finally{ui.close();}
});
test('non-NA or additional restrictive filters do not introduce separate options outside the selected scope',async()=>{
 for(const route of ['?dish=roast-chicken','?family=Mocktail&menu=listed&strength=menu-nonalcoholic&dish=roast-chicken','?scope=favorites&menu=listed&strength=menu-nonalcoholic&dish=roast-chicken']){
  const ui=await mount(route);try{await open(ui);select(ui,'#tablePairingSelect','waffles');assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$(content).textContent,'');}finally{ui.close();}
 }
});
test('separate option disclosure uses wrapping full-height native summary and relative text',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 assert.match(css,/\.table-pairing \.table-separate-nonalcoholic summary\s*\{[^}]*min-height:\s*44px[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.table-separate-nonalcoholic li\s*\{[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
});
test('an optional food delay never exposes a stale individual list and same-pair reload is collapsed',async()=>{
 let finishFood;const delayed=new Promise(resolve=>{finishFood=resolve;});
 const initialHistory={voodoo:{tablePairing:{primary:'roast-chicken',second:'waffles',open:true,visible:6,query:''}}};
 let ui=await mount(scope+'roast-chicken',{initialHistory,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});let history,url;
 try{
  assert.equal(ui.$('#tablePairing').hidden,true);assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$(content).textContent,'');
  finishFood(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$(panel).hidden);
  assert.equal(ui.$(panel).open,false);ui.click(panel+' summary');verifyGroup(ui,'roast-chicken');verifyGroup(ui,'waffles');
  ui.win.dispatchEvent(new ui.win.Event('storage'));assert.equal(ui.$(panel).open,true);
  history=ui.win.history.state;url=ui.win.location.search;
 }finally{ui.close();}
 ui=await mount(url,{initialHistory:history});try{
  assert.equal(ui.$('#tablePairingSelect').value,'waffles');assert.equal(ui.$(panel).hidden,false);assert.equal(ui.$(panel).open,false);
 }finally{ui.close();}
});
