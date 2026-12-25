import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {normalizeCatalog,searchDishes} from '../js/catalog.js';
import {FOOD_GROUPS,HISTORICAL_FOOD_ROUTES,UNPAIRED_DISH_IDS,EXPECTED_ACTIVE_DISH_IDS,EXPECTED_FOOD_RECORD_COUNT,expectedServiceIds,expectedSectionIds,EXPECTED_YOU_PICK_IDS} from './food-expectations.mjs';
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
test('exact independently maintained food roster, service memberships and previous routes are complete',()=>{
 const raw=read('data/food.json'),food=validateFood(raw);
 assert.equal(raw.dishes.length,EXPECTED_FOOD_RECORD_COUNT);
 assert.deepEqual(food.map(d=>d.id).sort(),EXPECTED_ACTIVE_DISH_IDS);
 assert.equal(new Set(EXPECTED_ACTIVE_DISH_IDS).size,EXPECTED_ACTIVE_DISH_IDS.length);
 for(const group of FOOD_GROUPS)for(const id of group.ids){
  const dish=food.find(d=>d.id===id);assert.equal(dish.service,group.service,id);assert.equal(dish.menuSection||'',group.section,id);
 }
 for(const service of ['Brunch','Lunch','Dinner','Dessert'])assert.deepEqual(searchDishes(food,'',service).map(d=>d.id).sort(),expectedServiceIds(service),service);
 for(const section of [...new Set(FOOD_GROUPS.map(g=>g.section).filter(Boolean))])assert.deepEqual(searchDishes(food,section).map(d=>d.id).sort(),section==='Lunch Special'?EXPECTED_YOU_PICK_IDS:expectedSectionIds(section),section);
 assert.deepEqual(raw.dishes.filter(d=>d.status==='not-found').map(d=>[d.id,d.replacedBy]).sort(),HISTORICAL_FOOD_ROUTES.slice().sort());
 const entries=normalizeCatalog(read('data/drinks.json'));const paired=new Set(entries.flatMap(e=>e.pairings.restaurant.map(p=>p.dishId)));
 assert.deepEqual(food.filter(d=>!paired.has(d.id)).map(d=>d.id).sort(),UNPAIRED_DISH_IDS.slice().sort());
});
