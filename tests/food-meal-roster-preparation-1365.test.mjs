import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('../data/food.json',import.meta.url),'utf8')));
test('one ephemeral menu comparison pass serves every prospective service count and coverage row, without changing exact result identities',()=>{
 let comparisons=0;
 const reader=cat.prepareDishMealPriceRoster(food,'dinner-higher',dish=>{comparisons++;return cat.compareDishMealPrices(dish);});
 for(const service of ['',...cat.DISH_LOOKUP_SERVICES]){
  assert.deepEqual(reader.search(service).map(d=>d.id),cat.searchDishLookup(food,'dinner regular price higher',service).map(d=>d.id),service);
  assert.deepEqual(reader.eligible(service).map(d=>d.id),food.filter(d=>cat.foodMealPriceRosterMatches(d,'any',service)).sort((a,b)=>a.name.localeCompare(b.name)).map(d=>d.id));
 }
 assert.equal(comparisons,food.length);assert.equal(reader.eligible('').length,53);assert.equal(reader.search('').length,32);
 // Fresh data receives a fresh pass; a changed evidence date cannot reuse a price.
 const changed=food.map(d=>d.id==='gumbo'?{...d,checkedAt:'2026-12-29'}:d);
 assert.ok(!cat.prepareDishMealPriceRoster(changed,'dinner-higher').search('').some(d=>d.id==='gumbo'));
 assert.ok(reader.search('').some(d=>d.id==='gumbo'));
});
