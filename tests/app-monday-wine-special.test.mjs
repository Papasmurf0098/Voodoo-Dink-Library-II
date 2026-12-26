import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until,pause} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
import {FILTER_DEFAULTS,readRoute} from '../js/route.js';
import {validateFood} from '../js/data.js';
const entries=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const priorIds=['barone-fini','beeker','boneshaker','chalk-hill','fleurs-de-prairie','meiomi','moet-chandon','opera-prima','proverb','sterling-vintners','thomas-schmitt'];
const ids=['barone-fini','beeker','boneshaker','fleurs-de-prairie','meiomi','moet-chandon','opera-prima','proverb','sterling-vintners','thomas-schmitt','wither-hills'];
const base={...FILTER_DEFAULTS,scope:'all',favorites:new Set(),recent:[],sort:catalog.DEFAULT_SORT};
const key='monday-wines';
test('Monday wine special is exact source-listed bottle membership, not all wine or a generic Monday promotion',()=>{
 assert.deepEqual(entries.filter(e=>catalog.getBeverageMenuSections(e).includes(key)).map(e=>e.id).sort(),ids);
 const e=entries.find(e=>e.id==='meiomi');
 assert.deepEqual(catalog.getBeverageMenuSections({...e,menu:{status:'not-found'}}),[]);
 assert.deepEqual(catalog.getBeverageMenuSections({...e,id:'unverified'}),[]);
 assert.deepEqual(catalog.getBeverageMenuSections({...e,family:'Spirit'}),[]);
 assert.deepEqual(catalog.getCocktailMenuSections(e),[]);
 const prior=JSON.parse(readFileSync(new URL('audits/monday-wine-special-2026-12-25.json',root),'utf8'));
 assert.deepEqual(prior.members.map(x=>x.id).sort(),priorIds);assert.equal(prior.checkedAt,'2026-12-25');
 const ledger=JSON.parse(readFileSync(new URL('audits/monday-wine-special-2026-12-26.json',root),'utf8'));
 assert.deepEqual(ledger.members.map(x=>x.id).sort(),ids);
 assert.equal(ledger.sourceUrl,'https://voodoobayou.com/menu/');assert.equal(ledger.checkedAt,'2026-12-26');
 assert.match(ledger.scope,/selected bottles.*not.*current.*stock/i);
});
test('Monday wine section routes and prospective counts preserve dish, text, tasting, Saved and category filters',()=>{
 assert.equal(readRoute('?family=Wine&menuSection=monday-wines',entries,food).menuSection,key);
 for(const extra of [{},{family:'Wine'},{family:'Cocktail'},{query:'Chardonnay'},{dish:'raw-oysters'},{menu:'not-found'},{tastingOnly:true,tastingStage:'Palate',query:'pear'},{scope:'favorites',favorites:new Set(['meiomi','moet-chandon','darioush'])}]){
  const s={...base,...extra},count={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),tastingStages:new Map(),menuSections:new Map()};
  const expected=catalog.filterCatalog(entries,s).filter(e=>ids.includes(e.id)).map(e=>e.id);
  const actual=catalog.filterCatalog(entries,{...s,menuSection:key},{navigationCounts:count}).map(e=>e.id);
  assert.deepEqual(actual,expected,JSON.stringify(extra));
  assert.equal(count.menuSections.get(key)||0,expected.length,JSON.stringify(extra));
 }
});
test('Wine Refine has exact Monday choices and named direct menu browsing returns to the exact wine origin',async()=>{
 const ui=await mount('?family=Wine&q=Meiomi');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.equal(ui.$('#menuSectionFilter').hidden,false);
  assert.deepEqual([...ui.$('#menuSectionSelect').options].map(x=>x.value),['',key]);
  assert.match(ui.$('#menuSectionSelect option[value="monday-wines"]').textContent,/Monday wine special \(1\)/);
  ui.click('.card-open');await pause();
  const originURL=ui.win.location.href;
  const target=ui.$('[data-action="browse-menu-section"][data-section="monday-wines"]');assert.ok(target);
  assert.match(ui.$('#profileMenuSections').textContent,/selected bottles.*Monday.*2026-12-26|Monday.*selected bottles.*2026-12-26/i);
  ui.$('.profile-scroll').scrollTop=238;target.click();
  assert.equal(ui.$('#resultCount').textContent,'11 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  assert.equal(new URL(ui.win.location.href).searchParams.get('menuSection'),key);
  assert.match(ui.$('#menuSectionScope').textContent,/selected bottles.*confirm current service/i);
  const ret=ui.$('[data-action="return-pairing-profile"]');assert.equal(ret.hidden,false);ret.click();
  await until(()=>ui.$('#profileTitle').textContent==='Meiomi Pinot Noir');
  await until(()=>ui.win.document.activeElement.dataset.section===key);
  assert.equal(ui.win.location.href,originURL);assert.equal(ui.$('.profile-scroll').scrollTop,238);
 }finally{ui.close();}
});
test('nonparticipating wine has no Monday badge, and direct filtered route may recover by clearing section only',async()=>{
 const ui=await mount('?family=Wine&menuSection=monday-wines&q=Darioush');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.equal(ui.$('#menuSectionSelect').value,key);
  // The active section chip clears just this restriction, not wine or query.
  const chip=ui.$('[data-action="remove-filter"][data-filter="menuSection"]');assert.ok(chip);chip.click();
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.equal(ui.$('#searchInput').value,'Darioush');
  ui.click('.card-open');assert.equal(ui.$('#profileMenuSections'),null);
 }finally{ui.close();}
});

test('live shortlist correction exposes only the selected bottle offer and retains ordinary Chalk Hill',async()=>{
 const ui=await mount('?family=Wine&menuSection=monday-wines');try{
  assert.equal(ui.$('#resultCount').textContent,'11 profiles');
  assert.equal(ui.$('[data-card-id="chalk-hill"]'),null);
  assert.ok(ui.$('[data-card-id="wither-hills"]'));
  assert.match(ui.$('#stageSummary').textContent,/50% off selected bottles.*2026-12-26.*confirm current service/i);
  assert.match(ui.$('#menuSectionScope').textContent,/50% off selected bottles.*2026-12-26/i);
  ui.click('[data-card-id="wither-hills"] .card-open');
  assert.match(ui.$('#profileMenuSections').textContent,/50% off selected bottles.*2026-12-26/i);
  assert.equal(ui.$('#profileMenuSections').querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
  assert.doesNotMatch(ui.$('#profileMenuSections').textContent,/\$|per glass/i);
 }finally{ui.close();}
 const ordinary=await mount('?drink=chalk-hill');try{
  assert.ok(ordinary.$('#profileTitle').textContent.includes('Chalk Hill'));
  assert.equal(ordinary.$('#profileMenuSections'),null);
 }finally{ordinary.close();}
});
