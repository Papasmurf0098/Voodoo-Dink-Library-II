import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const pr='program:you-pick-2';
test('standard lunch combo total exists only as scoped group reference for exact official choices',()=>{
 assert.equal(typeof cat.getPublishedLunchComboScope,'function');
 const ref=cat.YOU_PICK_TWO_PRICE_REFERENCE;assert.ok(ref);assert.equal(ref.rate,'$15.99');assert.equal(ref.checkedAt,'2026-12-26');assert.equal(ref.sourceUrl,'https://voodoobayou.com/menu/');
 assert.match(ref.scope,/Mon–Fri.*open–3 PM/i);assert.match(ref.detail,/one soup, salad or side.*one entree.*upgrades.*not.*priced.*not.*per.item/i);
 const expected=cat.searchDishes(food,'',pr);assert.equal(expected.length,11);
 for(const d of food){
  assert.equal(Boolean(cat.getPublishedLunchComboScope(d,'',pr)),expected.includes(d),d.id);
  assert.equal(cat.getPublishedLunchComboScope(d,'',''),null);
  assert.equal(cat.getPublishedDishLookupRate(d,'',pr),null);
 }
 assert.equal(cat.getPublishedLunchComboScope(food.find(d=>d.id==='gumbo'),'You Pick 2',''),ref);
 assert.equal(cat.getPublishedLunchComboScope(food.find(d=>d.id==='gumbo'),'gumbo',''),null);
 assert.equal(cat.getPublishedLunchComboScope(food.find(d=>d.id==='gumbo'),'You Pick 2','Lunch'),null);
 assert.equal(cat.getPublishedLunchComboScope({...food.find(d=>d.id==='gumbo'),serviceEvidence:[]},'',pr),null);
 const ledger=JSON.parse(readFileSync(new URL('audits/you-pick-two-price-2026-12-26.json',root),'utf8'));assert.equal(ledger.rate,ref.rate);assert.equal(ledger.detail,ref.detail);assert.equal(ledger.checkedAt,ref.checkedAt);
});
const choose=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const query=(ui,value)=>{const n=ui.$('#dishLookupInput');n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
function assertCombo(node){assert.ok(node&&!node.hidden);assert.match(node.textContent,/You Pick 2.*\$15\.99.*standard combination.*one soup, salad or side.*one entree.*not.*per.item.*2026-12-26.*confirm/is);assert.equal(node.querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');}
test('exact program and literal typed lookup show only combo total once, never on individual dish rows',async()=>{
 const ui=await mount('?family=Wine');try{
  const route=ui.win.location.href;ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  choose(ui,'#dishServiceSelect',pr);assert.match(ui.$('#dishLookupCount').textContent,/11 dishes/);assertCombo(ui.$('#dishProgramPriceScope'));assert.equal(ui.$('.dish-program-rate'),null);
  choose(ui,'#dishServiceSelect','');query(ui,'You Pick 2');assertCombo(ui.$('#dishProgramPriceScope'));assert.equal(ui.$('.dish-program-rate'),null);assert.equal(ui.win.location.href,route);
  query(ui,'gumbo');assert.equal(ui.$('#dishProgramPriceScope').hidden,true);
 }finally{ui.close();}
});
test('complementary table context shows only total; incompatible and ordinary pairings do not',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  assertCombo(ui.$('#tablePairingPriceScope'));
  const origin=ui.win.location.href;choose(ui,'#tablePairingSelect','cajun-fries-lunch-special');assertCombo(ui.$('#tablePairingPriceScope'));
  assert.match(ui.$('#tablePairingCount').textContent,/4 reviewed profiles/);assert.equal(ui.win.location.href,origin);
  ui.click('#tablePairingResults [data-drink-id="san-pellegrino"].table-pairing-open');await until(()=>ui.$('#profileService'));
  assertCombo(ui.$('#profileService .table-combo-price'));
  const beverage=ui.$('#profileService .profile-other-price');assert.match(beverage.textContent,/regular beverage price: \$6\.50.*Non-Alcoholic/is);
  assert.doesNotMatch(beverage.textContent,/\$15\.99/);assert.doesNotMatch(ui.$('#profileService .table-combo-price').textContent,/\$6\.50/);
  const go=ui.win.history.go.bind(ui.win.history);
  ui.win.history.go=depth=>setTimeout(()=>go(depth),100);
  ui.click('.profile-back');
  await until(()=>ui.win.location.href===origin && ui.$('#profileLayer').getAttribute('aria-hidden')==='true' && !ui.$('#profileLayer').classList.contains('is-open') && ui.$('#tablePairingSelect').value==='cajun-fries-lunch-special');
  assertCombo(ui.$('#tablePairingPriceScope'));assert.match(ui.$('#tablePairingCount').textContent,/4 reviewed profiles/);
  choose(ui,'#tablePairingSelect','burger');assert.equal(ui.$('#tablePairingPriceScope').hidden,true);
  choose(ui,'#dishSelect','gumbo');ui.click('#tablePairing summary');assert.equal(ui.$('#tablePairingPriceScope').hidden,true);
 }finally{ui.close();}
 const direct=await mount('?drink=san-pellegrino&dish=fried-chicken-lunch-special');try{assert.equal(direct.$('#profileService .table-combo-price'),null);}finally{direct.close();}
});
