import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog} from '../js/catalog.js';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const drinks=normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')));
const dishes=validateFood(JSON.parse(readFileSync(new URL('../data/food.json',import.meta.url),'utf8')));
const get=id=>structuredClone(drinks.find(d=>d.id===id)),dish=id=>structuredClone(dishes.find(d=>d.id===id));
test('exact prior or same-day menu evidence retains audited beverage prices, changed sources/dates suppress them',()=>{
 const cocktail=get('black-magic-lemonade'),brunch=get('bottomless-mimosa'),beer=get('stella');
 for(const day of ['2024-02-29','2026-09-06','2026-12-26']){
  for(const e of [cocktail,brunch,beer])e.menu.checkedAt=day;
  assert.equal(cat.getPublishedRegularCocktailPrices(cocktail)[0].rate,'$13.99');
  assert.equal(cat.getPublishedCocktailProgramRate(cocktail,'happy-hour').program,'Happy Hour');
  assert.equal(cat.getPublishedCocktailProgramRate(cocktail,'bourbon-bash-monday').rate,'$5');
  assert.equal(cat.getPublishedBrunchCocktailPrices(brunch).length,2);
  assert.equal(cat.getPublishedOtherMenuPrice(beer).rate,'$7 each');
 }
 for(const patch of [{checkedAt:'2026-12-27'},{sourceUrl:'https://voodoobayou.com/other-menu/'},{checkedAt:''},{checkedAt:'2026-02-30'},{checkedAt:'2025-02-29'},{checkedAt:'2026-09'}]){
  for(const id of ['black-magic-lemonade','bottomless-mimosa','stella']){
   const e=get(id);Object.assign(e.menu,patch);
   assert.deepEqual(cat.getPublishedRegularCocktailPrices(e),[]);assert.equal(cat.getPublishedCocktailProgramRate(e,'happy-hour'),null);assert.equal(cat.getPublishedCocktailProgramRate(e,'bourbon-bash-monday'),null);assert.deepEqual(cat.getPublishedBrunchCocktailPrices(e),[]);assert.equal(cat.getPublishedOtherMenuPrice(e),null);assert.equal(e.menu.status,'listed');
  }
 }
});
test('regular dish and dessert dates cannot revive old amounts while separate special note remains independently valid',()=>{
 const burger=dish('burger');assert.ok(cat.getPublishedRegularDishRate(burger,'Lunch'));assert.ok(cat.getPublishedDishLookupRate(burger,'','program:happy-hour-bar-bites'));
 for(const patch of [{checkedAt:'2026-12-27'},{checkedAt:''},{checkedAt:'2026-02-30'}]){
  const d=dish('burger');Object.assign(d,patch);
  assert.equal(cat.getPublishedRegularDishRate(d,'Lunch'),null);assert.deepEqual(cat.getPublishedRegularDishRates(d),[]);assert.ok(cat.getPublishedDishLookupRate(d,'','program:happy-hour-bar-bites'));assert.ok(cat.dishServiceMatches(d,'Lunch'));
  const dessert=dish('beignets');Object.assign(dessert,patch);assert.equal(cat.getPublishedDessertDishRate(dessert),null);assert.ok(cat.dishServiceMatches(dessert,'Dessert'));
 }
 assert.ok(cat.getPublishedRegularDishRate({...burger,checkedAt:'2026-12-26'},'Dinner'));
 assert.equal(cat.getPublishedRegularDishRate({...burger,sourceUrl:'https://voodoobayou.com/other-menu/'},'Lunch'),null);
});
