import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {parseRegularDrinkPriceQuery,parseRegularDishPriceQuery,exactFoodBudgetQuery,normalizeCatalog,filterCatalog,searchComparison} from '../js/catalog.js';
const p=parseRegularDrinkPriceQuery;
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const s={family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',menuSection:'',strengthScope:''};
test('explicit drink budget wording is only interpreted in drink search/comparison, with exact regular price bounds',()=>{
 for(const [words,plain] of [['What drinks are under $8?','under $8'],['Show me drinks $7','$7'],['Which beverages are up to $15?','at most $15']]){
  assert.deepEqual(p(words),parseRegularDishPriceQuery(plain));assert.equal(parseRegularDishPriceQuery(words),null);assert.equal(exactFoodBudgetQuery(words),null);
  assert.deepEqual(filterCatalog(entries,{...s,query:words}).map(e=>e.id),filterCatalog(entries,{...s,query:plain}).map(e=>e.id));assert.deepEqual(searchComparison(entries,'stella',words).map(e=>e.id),searchComparison(entries,'stella',plain).map(e=>e.id));
 }
 for(const words of ['food under $12','What dishes are under $12?','What drinks are under $8 today?','sweet cocktails under $8','what drinks are under 8','drinks under $8 including tip','drinks under $8 each'])assert.equal(p(words),null);
 assert.ok(exactFoodBudgetQuery('What dishes are under $12?'));
});
test('explicit drink-budget query retains source units, while local food search does not reinterpret it as a dish budget',async()=>{
 const words='Show me drinks $7';const ui=await mount('?family=Beer&q='+encodeURIComponent(words));try{
  await until(()=>!ui.$('#drinkPriceLookupScope').hidden);assert.match(ui.$('[data-card-id="stella"] .drink-price-match').textContent,/\$7 each.*Drafts/);assert.equal(ui.$('#foodProgramQueryJump').hidden,true);assert.equal(ui.$('#searchInput').value,words);
  ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);const f=ui.$('#dishLookupInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$('#dishPriceLookupScope').hidden,true);assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
test('comparison accepts exact drink budget but not food budget and retains the selected profile',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');try{
  ui.click('#profileCompare summary');const f=ui.$('#compareSearch');f.value='Show me drinks $13.99';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));const row=ui.$('[data-compare-id="bourbon-peach-tea"]');assert.ok(row);assert.match(row.querySelector('.compare-price-match').textContent,/\$13\.99.*Cocktails/);assert.match(ui.$('#compareStatus').textContent,/regular price.*unit/i);
  ui.click('[data-compare-id="bourbon-peach-tea"]');f.value='What dishes are under $12?';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$('#compareResults .compare-price-match'),null);assert.equal(ui.$('#compareOutput').dataset.compareId,'bourbon-peach-tea');
 }finally{ui.close();}
});
