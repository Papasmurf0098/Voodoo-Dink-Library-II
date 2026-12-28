import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {getPublishedRegularDishServing,getPublishedRegularDishRate} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'))),by=id=>food.find(d=>d.id===id);
const rows=[
 ['bayou-breakfast-slam','2 eggs','$20'],
 ['avocado-toast','2 poached eggs','$20'],
 ['steak-eggs','6 oz blackened sirloin · 2 eggs','$30'],
 ['eggs-sardou','3 baked eggs','$19']
];
test('four exact published Brunch portions attach separately dated serving evidence to existing regular price rows',()=>{
 for(const [id,text,price] of rows){
  const d=by(id),s=getPublishedRegularDishServing(d,'Brunch');assert.deepEqual(s,{text,checkedAt:'2026-12-28',sourceUrl:'https://voodoobayou.com/menu/'});
  const r=getPublishedRegularDishRate(d,'Brunch');assert.equal(r.rate,price);assert.equal(r.checkedAt,'2026-12-26');assert.deepEqual(r.listedServing,s);
  assert.equal(getPublishedRegularDishServing(d,'Lunch'),null);assert.equal(getPublishedRegularDishServing(d,'Dinner'),null);
  assert.equal(getPublishedRegularDishServing({...d,checkedAt:'2026-12-29'},'Brunch'),null);
  assert.equal(getPublishedRegularDishServing({...d,sourceUrl:'https://example.com/menu'},'Brunch'),null);
 }
 assert.match(getPublishedRegularDishRate(by('avocado-toast'),'Brunch').portion,/Optional 2 bacon pieces \+\$3, not included in base/);
 assert.doesNotMatch(getPublishedRegularDishServing(by('avocado-toast'),'Brunch').text,/bacon/);
 for(const id of ['crab-benedict','crawfish-benedict','bacon-benedict','banana-french-toast-sticks'])assert.equal(getPublishedRegularDishServing(by(id),'Brunch'),null,id);
 assert.equal(getPublishedRegularDishServing(by('filet'),'Brunch'),null);
});
