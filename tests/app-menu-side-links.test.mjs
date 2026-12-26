import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import * as catalog from '../js/catalog.js';
const raw=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')),food=validateFood(raw);
const linked=(dishes,id)=>{assert.equal(typeof catalog.getDishMenuLinks,'function','menu link selector required');return catalog.getDishMenuLinks(dishes,id);};
const ids=(dishes,id)=>linked(dishes,id).map(row=>row.dish.id).sort();
const box=ui=>ui.$('#selectedDish .dish-menu-links');
const buttons=ui=>[...ui.win.document.querySelectorAll('#selectedDish .dish-menu-links [data-action="browse-menu-linked-dish"]')];
const select=(ui,id)=>{const el=ui.$('#dishSelect');el.value=id;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('eight exact current plate-and-side relationships are reciprocal, source-scoped and not fuzzy',()=>{
 const expected={
  'braised-green-beans':['redfish','voodoo-krewe-snapper'],
  'smokey-collards':['roast-chicken'],
  'crawfish-cornbread-stuffing':['voodoo-krewe-snapper'],
  'cajun-waffle-fries':['blackened-chicken-po-boy','fried-chicken-sandwich','fried-oyster-po-boy','shrimp-po-boy'],
  'redfish':['braised-green-beans'],
  'voodoo-krewe-snapper':['braised-green-beans','crawfish-cornbread-stuffing'],
  'roast-chicken':['smokey-collards'],
  'blackened-chicken-po-boy':['cajun-waffle-fries'],
  'shrimp-po-boy':['cajun-waffle-fries'],
  'fried-oyster-po-boy':['cajun-waffle-fries'],
  'fried-chicken-sandwich':['cajun-waffle-fries']
 };
 for(const [id,list] of Object.entries(expected)){
  assert.deepEqual(ids(food,id),list.slice().sort(),id);
  for(const row of linked(food,id)){assert.equal(row.sourceUrl,'https://voodoobayou.com/menu/');assert.equal(row.checkedAt,'2026-12-25');assert.ok(['plate','side'].includes(row.kind));}
 }
 for(const id of ['cajun-fries-lunch-special','burger','mac','grits','red-beans-rice','nonexistent','__proto__'])assert.deepEqual(ids(food,id),[],id);
 assert.equal(food.flatMap(d=>linked(food,d.id)).length,16);
});
test('changed or missing exact main components and source scopes suppress only affected menu links',()=>{
 const changed=structuredClone(food);changed.find(d=>d.id==='redfish').components='Redfish with seasonal greens';
 assert.deepEqual(ids(changed,'braised-green-beans'),['voodoo-krewe-snapper']);
 changed.find(d=>d.id==='voodoo-krewe-snapper').sourceUrl='https://example.com/menu';
 assert.deepEqual(ids(changed,'braised-green-beans'),[]);assert.deepEqual(ids(changed,'crawfish-cornbread-stuffing'),[]);
 const removed=food.filter(d=>d.id!=='cajun-waffle-fries');assert.deepEqual(ids(removed,'shrimp-po-boy'),[]);
 const archived=structuredClone(food);archived.find(d=>d.id==='braised-green-beans').status='not-found';assert.deepEqual(ids(archived,'redfish'),[]);
});
test('unpaired green beans link to whole plates but do not inherit pairings; exact selection and reverse preserve drink filter',async()=>{
 const ui=await mount('?dish=braised-green-beans&family=Wine&q=Kim%20Crawford');try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.ok(box(ui));assert.match(box(ui).querySelector('summary').textContent,/Also listed on these plates \(2\)/);
  ui.click('#selectedDish .dish-menu-links summary');assert.deepEqual(buttons(ui).map(b=>b.dataset.dish).sort(),['redfish','voodoo-krewe-snapper']);
  assert.match(box(ui).textContent,/Pairings are for each exact dish.*preparation may differ/is);
  assert.match(box(ui).textContent,/Menu links checked 2026-12-25/);
  assert.match(ui.$('#selectedDish .dish-menu-context').textContent,/not on the standalone side line/);
  const button=ui.$('[data-action="browse-menu-linked-dish"][data-dish="redfish"]');assert.match(button.textContent,/Redfish.*14 reviewed drink suggestions/s);
  ui.click('[data-action="browse-menu-linked-dish"][data-dish="redfish"]');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(ui.$('#dishSelect').value,'redfish');
  const p=new URL(ui.win.location.href).searchParams;assert.equal(p.get('family'),'Wine');assert.equal(p.get('q'),'Kim Crawford');
  assert.match(ui.$('#selectedDish > p').textContent,/menu lists pork/);
  assert.match(box(ui).querySelector('summary').textContent,/Listed standalone sides \(1\)/);
  ui.click('#selectedDish .dish-menu-links summary');ui.click('[data-action="browse-menu-linked-dish"][data-dish="braised-green-beans"]');
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#dishSelect').value,'braised-green-beans');
  assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'Kim Crawford');assert.equal(ui.win.document.activeElement.id,'resultCount');
 }finally{ui.close();}
});
test('regular fries link to exactly four plates while the special fries has no link; disconnected stale control and closed disclosure do nothing',async()=>{
 const ui=await mount('?dish=cajun-waffle-fries');try{
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');assert.ok(box(ui));
  ui.click('#selectedDish .dish-menu-links summary');assert.equal(buttons(ui).length,4);
  const stale=ui.$('[data-action="browse-menu-linked-dish"][data-dish="shrimp-po-boy"]');
  ui.click('#selectedDish .dish-menu-links summary');stale.click();assert.equal(ui.$('#dishSelect').value,'cajun-waffle-fries');
  select(ui,'cajun-fries-lunch-special');assert.equal(box(ui),null);stale.click();assert.equal(ui.$('#dishSelect').value,'cajun-fries-lunch-special');assert.equal(ui.$('#resultCount').textContent,'4 profiles');
 }finally{ui.close();}
});
test('dated source ledger exactly describes all eight links, and filters do not destroy open disclosure or focus',async()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/menu-side-links-2026-12-25.json',root),'utf8'));
 assert.equal(ledger.checkedAt,'2026-12-25');assert.equal(ledger.sourceUrl,'https://voodoobayou.com/menu/');
 assert.equal(ledger.links.reduce((n,row)=>n+row.sideIds.length,0),8);
 assert.deepEqual(Object.keys(ledger.sideNames).sort(),['braised-green-beans','cajun-waffle-fries','crawfish-cornbread-stuffing','smokey-collards']);
 for(const [id,name] of Object.entries(ledger.sideNames))assert.equal(food.find(d=>d.id===id).name,name);
 for(const row of ledger.links){assert.equal(food.find(d=>d.id===row.plateId).components,row.components);assert.deepEqual(ids(food,row.plateId),row.sideIds.slice().sort());}
 const ui=await mount('?dish=voodoo-krewe-snapper');try{
  const details=box(ui);ui.click('#selectedDish .dish-menu-links summary');
  const link=ui.$('[data-action="browse-menu-linked-dish"][data-dish="crawfish-cornbread-stuffing"]');link.focus();
  const field=ui.$('#searchInput');field.value='Kim Crawford';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Kim Crawford');
  assert.equal(box(ui),details);assert.equal(details.open,true);assert.equal(ui.$('[data-action="browse-menu-linked-dish"][data-dish="crawfish-cornbread-stuffing"]'),link);assert.equal(ui.win.document.activeElement,link);
  ui.click('[data-action="browse-menu-linked-dish"][data-dish="crawfish-cornbread-stuffing"]');
  assert.equal(ui.$('#dishSelect').value,'crawfish-cornbread-stuffing');assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  ui.win.history.back();await until(()=>ui.$('#dishSelect').value==='voodoo-krewe-snapper');
  assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'Kim Crawford');assert.ok(box(ui));
 }finally{ui.close();}
});
test('renamed standalone side suppresses exact named links without changing other stable identities',()=>{
 const changed=structuredClone(food);
 changed.find(d=>d.id==='braised-green-beans').name='Seasonal vegetables';
 assert.deepEqual(ids(changed,'braised-green-beans'),[]);
 assert.deepEqual(ids(changed,'redfish'),[]);
 assert.deepEqual(ids(changed,'voodoo-krewe-snapper'),['crawfish-cornbread-stuffing']);
 assert.equal(changed.flatMap(d=>linked(changed,d.id)).length,12);
});
