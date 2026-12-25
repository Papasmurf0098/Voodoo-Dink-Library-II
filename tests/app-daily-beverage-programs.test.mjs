import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until,pause} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
import {FILTER_DEFAULTS,readRoute} from '../js/route.js';
import {validateFood} from '../js/data.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const key='bourbon-bash-monday';
const base={...FILTER_DEFAULTS,scope:'all',favorites:new Set(),recent:[],sort:cat.DEFAULT_SORT};
test('Bourbon Bash exact membership is confined to the one explicitly named cocktail',()=>{
 assert.deepEqual(entries.filter(e=>cat.getBeverageMenuSections(e).includes(key)).map(d=>d.id),['black-magic-lemonade']);
 assert.deepEqual(cat.getBeverageMenuSections({...get('black-magic-lemonade'),menu:{status:'not-found'}}),[]);
 assert.ok(cat.getBeverageMenuSections(get('black-magic-lemonade')).includes('happy-hour'));
 assert.equal(cat.beverageMenuSectionFamily(key),'Cocktail');
 assert.equal(readRoute('?family=Cocktail&menuSection='+key,entries,food).menuSection,key);
 for(const extra of [{},{family:'Cocktail'},{family:'Whiskey'},{query:'blackberry'},{dish:'roast-chicken'},{menu:'not-found'},{scope:'favorites',favorites:new Set(['black-magic-lemonade','voodoo-smoked-old-fashioned'])}]){
  const state={...base,...extra},counts={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),tastingStages:new Map(),menuSections:new Map()};
  const wanted=cat.filterCatalog(entries,state).filter(e=>e.id==='black-magic-lemonade').map(e=>e.id);
  assert.deepEqual(cat.filterCatalog(entries,{...state,menuSection:key},{navigationCounts:counts}).map(e=>e.id),wanted);
  assert.equal(counts.menuSections.get(key)||0,wanted.length);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/daily-beverage-programs-2026-12-25.json',root),'utf8'));
 assert.deepEqual(ledger.exactNamedCocktailIds,['black-magic-lemonade']);
 assert.match(ledger.scope,/not.*stock|not.*availability/i);
});
test('named cocktail Service brief opens and returns to the one exact Bourbon Bash result with group-only qualification',async()=>{
 const ui=await mount('?family=Cocktail&q=Black+Magic+Lemonade');
 try{
  ui.click('.card-open');await pause();const origin=ui.win.location.href;
  const target=ui.$('[data-action="browse-menu-section"][data-section="'+key+'"]');assert.ok(target);
  assert.match(ui.$('#profileMenuSections').textContent,/Bourbon Bash.*dine-in.*Black Magic Lemonade.*bourbons.*Voodoo Old Fashioneds.*confirm/i);
  ui.$('.profile-scroll').scrollTop=231;target.click();assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.equal(ui.$('#menuSectionSelect').value,key);
  assert.match(ui.$('#menuSectionScope').textContent,/dine-in.*exact named cocktail.*confirm/i);
  ui.click('[data-action="return-pairing-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Black Magic Lemonade');
  await until(()=>ui.win.document.activeElement.dataset.section===key);
  assert.equal(ui.win.location.href,origin);assert.equal(ui.$('.profile-scroll').scrollTop,231);
 }finally{ui.close();}
});
test('generic Old Fashioned and Hurricanes promotion wording is visible as context only, not asserted membership',async()=>{
 const matches=['voodoo-smoked-old-fashioned','house-old-fashioned','blantons-private-barrel-old-fashioned','frozen-hurricane'];
 assert.deepEqual(cat.getBeverageProgramContext({...get('frozen-hurricane'),id:'constructor'}),[]);
 assert.deepEqual(cat.getBeverageProgramContext({...get('frozen-hurricane'),menu:{status:'not-found'}}),[]);
 assert.deepEqual(cat.getBeverageProgramContext({...get('frozen-hurricane'),duplicateOf:'other'}),[]);
 for(const id of matches){
  const e=get(id),notes=cat.getBeverageProgramContext(e);assert.equal(notes.length,1,id);
  assert.equal(notes[0].checkedAt,'2026-12-25');assert.equal(notes[0].sourceUrl,'https://voodoobayou.com/menu/');
  assert.match(notes[0].detail,/not.*(?:specific|exact|version|expression)|does not.*(?:specific|exact|version|expression)/i);
  assert.ok(!cat.getBeverageMenuSections(e).includes(key),id);
 }
 const ui=await mount('?drink=frozen-hurricane');
 try{
  const section=ui.$('#profileMenuSections');
  assert.match(section.textContent,/Fat Tuesdays.*Hurricanes.*does not.*frozen version/i);
  assert.equal(section.querySelector('[data-section="'+key+'"]'),null);
  assert.equal(section.querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
 }finally{ui.close();}
});
test('Whiskey Bourbon collection has a group-level source note, but individual bottle membership is not inferred',async()=>{
 const ui=await mount('?family=Whiskey&category=Bourbon');
 try{
  assert.match(ui.$('#stageSummary').textContent,/Bourbon Bash Mondays.*group.*confirm bottle eligibility/i);
  assert.equal([...ui.$('#menuSectionSelect').options].some(o=>o.value===key),false);
  assert.ok(!cat.getBeverageMenuSections(get('makers-mark')).includes(key));
 }finally{ui.close();}
});
