import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeCatalog } from '../js/catalog.js';
import { readRoute, routeUrl, profileUrl } from '../js/route.js';
const entries = normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json', import.meta.url))));
const food = [{ id: 'new-dish', legacyIds: ['old-dish'] }];

test('route validation canonicalizes legacy IDs and rejects invalid filters', () => {
  const duplicate = entries.find((entry) => entry.legacyIds.length);
  const state = readRoute(`?drink=${duplicate.legacyIds[0]}&dish=old-dish&category=bad&family=Cocktail&sort=bad&flavor=bad`, entries, food);
  assert.equal(state.selectedId, duplicate.id);
  assert.equal(state.dish, 'new-dish');
  assert.equal(state.category, 'All');
  assert.equal(state.sort, 'relevance');
  assert.equal(state.flavor, '');
  const roundTrip = readRoute(new URL(routeUrl('/library/', state), 'https://example.com').search, entries, food);
  assert.deepEqual(roundTrip, state);
  assert.equal(readRoute('?drink=missing', entries, food).missingDrink, true);
});

test('shared profile URLs omit private collection scopes and unrelated filters', () => {
  assert.equal(profileUrl('https://example.com/library/?scope=favorites&q=smoke#old', 'bourbon-peach-tea'), 'https://example.com/library/?drink=bourbon-peach-tea');
  assert.equal(readRoute('', entries, food).sort, 'relevance');
  assert.equal(readRoute('', entries, food, 'family').sort, 'family');
  assert.equal(readRoute('?sort=name', entries, food).sort, 'name');
  assert.match(routeUrl('/library/',{ ...readRoute('',entries,food), sort:'name' }), /sort=name/);
});

test('strength scope is a validated shareable collection filter, not a private profile link field', () => {
  for (const filter of ['reference','menu-nonalcoholic','unconfirmed']) {
    const state=readRoute('?strength='+filter+'&sort=abv-asc',entries,food);
    assert.equal(state.strengthScope,filter);
    assert.equal(routeUrl('/library/',state),'/library/?sort=abv-asc&strength='+filter);
    assert.equal(profileUrl('https://example.com/library/?strength='+filter,'the-grinch'),'https://example.com/library/?drink=the-grinch');
  }
  assert.equal(readRoute('?strength=invalid',entries,food).strengthScope,'');
});

test('training source search round-trips as a collection flag but not a shared profile field', () => {
  const state=readRoute('?q=black+tape&training=1',entries,food);
  assert.equal(state.trainingOnly,true);
  assert.equal(routeUrl('/library/',state),'/library/?q=black+tape&training=1');
  assert.equal(readRoute('?training=true',entries,food).trainingOnly,false);
  assert.equal(profileUrl('https://example.com/library/?training=1&q=black+tape','espresso-old-fashioned'),'https://example.com/library/?drink=espresso-old-fashioned');
});

test('training field route is validated, backward compatible and only active in training mode',()=>{
  for(const field of ['ingredients','build','ice','presentation']){
    const state=readRoute('?training=1&trainingField='+field+'&q=mint',entries,food);
    assert.equal(state.trainingField,field);
    assert.equal(new URL(routeUrl('/library/',state),'https://example.com').searchParams.get('trainingField'),field);
    assert.equal(profileUrl('https://example.com/library/?training=1&trainingField='+field,'verdita'),'https://example.com/library/?drink=verdita');
  }
  assert.equal(readRoute('?training=1&trainingField=invalid',entries,food).trainingField,'');
  assert.equal(readRoute('?trainingField=ingredients',entries,food).trainingField,'');
  assert.equal(readRoute('?training=1',entries,food).trainingField,'');
  assert.equal(routeUrl('/library/',{...readRoute('',entries,food),trainingField:'build'}),'/library/');
});

test('ingredient reference search round trips and cannot conflict with training mode',()=>{
  const state=readRoute('?q=gin+lime&ingredients=1',entries,food);
  assert.equal(state.ingredientsOnly,true);
  assert.equal(routeUrl('/library/',state),'/library/?q=gin+lime&ingredients=1');
  assert.equal(readRoute('?ingredients=true',entries,food).ingredientsOnly,false);
  assert.equal(readRoute('?ingredients=1&training=1',entries,food).ingredientsOnly,false);
  assert.equal(routeUrl('/library/',{...state,trainingOnly:true}),'/library/?q=gin+lime&training=1');
  assert.equal(profileUrl('https://example.com/library/?ingredients=1&q=mint','verdita'),'https://example.com/library/?drink=verdita');
});

test('historical dish routes retain the requested legacy identity until explicit selection',async()=>{
  const {validateFood}=await import('../js/data.js');
  const dishes=validateFood(JSON.parse(readFileSync(new URL('../data/food.json',import.meta.url))));
  for(const [oldId,currentId,oldName] of [
    ['mac','corn-ribs','Stuffed Mac & Cheese'],
    ['grits','voodoo-krewe-snapper','Shrimp & Grits'],
    ['fried-oysters','frenchmen-fried-oysters','Fried Oysters'],
  ]){
    const state=readRoute('?dish='+oldId,entries,dishes);
    assert.equal(state.dish,currentId);
    assert.equal(state.dishLegacy,oldId);
    assert.equal(dishes.find(d=>d.id===currentId).legacyDishes.find(d=>d.id===oldId).name,oldName);
    assert.equal(routeUrl('/library/',state),'/library/?dish='+oldId);
    assert.deepEqual(readRoute(new URL(routeUrl('/library/',state),'https://example.com').search,entries,dishes),state);
    assert.equal(routeUrl('/library/',{...state,dishLegacy:''}),'/library/?dish='+currentId);
  }
  assert.equal(readRoute('?dish=nonexistent',entries,dishes).dishLegacy,'');
});

test('tasting search round trips, excludes conflicts and does not leak into share profile links',()=>{
  const tasting=readRoute('?q=pear&tasting=1&family=Wine',entries,food);
  assert.equal(tasting.tastingOnly,true);
  const url=routeUrl('/library/',tasting);
  assert.match(url,/tasting=1/);
  assert.deepEqual(readRoute(new URL(url,'https://example.com').search,entries,food),tasting);
  assert.equal(readRoute('?tasting=true',entries,food).tastingOnly,false);
  const conflicting=readRoute('?tasting=1&ingredients=1&training=1',entries,food);
  assert.equal(conflicting.trainingOnly,true);assert.equal(conflicting.ingredientsOnly,false);assert.equal(conflicting.tastingOnly,false);
  const other=readRoute('?tasting=1&ingredients=1',entries,food);
  assert.equal(other.ingredientsOnly,true);assert.equal(other.tastingOnly,false);
  assert.equal(profileUrl('https://example.com/library/?tasting=1&q=pear','four-roses-bourbon'),'https://example.com/library/?drink=four-roses-bourbon');
});

test('tasting stage is validated and only survives in tasting-reference collections',()=>{
  for(const stage of ['Palate','Aroma','Body','Finish']){
    const route=readRoute('?tasting=1&tastingStage='+stage+'&q=smoke',entries,food);
    assert.equal(route.tastingStage,stage);
    assert.equal(new URL(routeUrl('/library/',route),'https://example.com').searchParams.get('tastingStage'),stage);
    assert.equal(profileUrl('https://example.com/library/?tasting=1&tastingStage='+stage,'verdita'),'https://example.com/library/?drink=verdita');
  }
  assert.equal(readRoute('?tastingStage=Palate',entries,food).tastingStage,'');
  assert.equal(readRoute('?tasting=1&tastingStage=unknown',entries,food).tastingStage,'');
  assert.equal(readRoute('?ingredients=1&tasting=1&tastingStage=Palate',entries,food).tastingStage,'');
});

test('reference ABV range round trips without leaking into single profile links',()=>{
  for(const key of ['reference-up-to-15','reference-15-to-40','reference-over-40']){
    const r=readRoute('?strength='+key+'&sort=abv-asc',entries,food);
    assert.equal(r.strengthScope,key);
    assert.equal(routeUrl('/library/',r),'/library/?sort=abv-asc&strength='+key);
    assert.equal(profileUrl('https://example.com/library/?strength='+key,'verdita'),'https://example.com/library/?drink=verdita');
  }
});

test('cocktail menu section is validated, shareable for collection and omitted from profile links',()=>{
  const state=readRoute('?menuSection=after-dinner&family=Cocktail',entries,food);
  assert.equal(state.menuSection,'after-dinner');
  assert.equal(routeUrl('/library/',state),'/library/?family=Cocktail&menuSection=after-dinner');
  assert.equal(readRoute('?menuSection=unknown',entries,food).menuSection,'');
  assert.equal(profileUrl('https://example.com/library/?menuSection=after-dinner','the-big-lebowski'),'https://example.com/library/?drink=the-big-lebowski');
});

test('either historical capitalization of the category resolves to one canonical route without dropping filters',()=>{
  for(const family of ['Whiskey','All']){
    for(const category of ['American Whiskey','American whiskey']){
      const state=readRoute('?family='+family+'&category='+encodeURIComponent(category)+'&q=High+West&scope=favorites',entries,food);
      assert.equal(state.category,'American whiskey');
      assert.equal(state.query,'High West');
      assert.equal(state.scope,'favorites');
      const roundTrip=readRoute(new URL(routeUrl('/library/',state),'https://example.com').search,entries,food);
      assert.deepEqual(roundTrip,state);
    }
  }
  assert.equal(readRoute('?family=Spirit&category=American+Whiskey',entries,food).category,'All');
});
