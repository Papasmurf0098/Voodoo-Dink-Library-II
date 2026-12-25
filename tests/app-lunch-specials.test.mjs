import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes,dishServiceContextMatch} from '../js/catalog.js';
const raw=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')),food=validateFood(raw),byId=new Map(food.map(d=>[d.id,d]));
const expected=['blackened-chicken-po-boy','cajun-fries-lunch-special','caesar','fried-chicken-lunch-special','fried-oyster-po-boy','gumbo','pear','red-beans-rice','shrimp-po-boy','smokey-collards','wings'].sort();
const web='https://voodoobayou.com/menu/';
const note=id=>byId.get(id)?.serviceEvidence?.find(x=>x.label==='You Pick 2 lunch special');
test('You Pick 2 finds all eleven precise option profiles without including prime rib po boy or claiming an ordinary meal',()=>{
 assert.deepEqual(searchDishes(food,'You Pick 2').map(x=>x.id).sort(),expected);
 assert.deepEqual(searchDishes(food,'Lunch Special').map(x=>x.id).sort(),expected);
 assert.deepEqual(searchDishes(food,'Wednesday Lunch'),[]);
 assert.deepEqual(searchDishes(food,'Fat Tuesday Dinner'),[]);
 for(const meal of ['Lunch','Dinner','Brunch','Dessert'])assert.equal(searchDishes(food,'You Pick 2',meal).length,0);
 for(const id of expected){
  const n=note(id);assert.ok(n,id);assert.equal(n.sourceUrl,web);assert.equal(n.checkedAt,'2026-12-25');
  assert.match(n.detail,/Monday–Friday.*open–3 PM/i);
  assert.match(n.detail,/one (?:soup, salad or side|entree)/i);
 }
 assert.match(note('caesar').detail,/full salad upgrade/i);
 assert.match(note('pear').detail,/full salad upgrade/i);
 assert.match(note('gumbo').detail,/cup of gumbo.*large.*upgrade/i);
 for(const id of ['blackened-chicken-po-boy','fried-oyster-po-boy','shrimp-po-boy']){
  assert.match(note(id).detail,/half po’ boy.*full.*upgrade/i);
  assert.equal(dishServiceContextMatch(byId.get(id),'You Pick 2'),'You Pick 2 lunch special');
 }
 assert.match(note('shrimp-po-boy').detail,/blackened or fried shrimp/i);
 assert.match(note('wings').detail,/four hickory-smoked chicken wings/i);
 assert.match(note('smokey-collards').detail,/ham hock/i);
 assert.match(note('red-beans-rice').detail,/pork/i);
 assert.equal(note('prime-rib-po-boy'),undefined);
 assert.equal(note('cajun-waffle-fries'),undefined);
 assert.equal(note('fried-chicken'),undefined);
});
test('special-only fries and two-piece chicken remain distinct identities with no assumed regular accompaniments and exact source-qualified pairings',async()=>{
 const fries=byId.get('cajun-fries-lunch-special'),chicken=byId.get('fried-chicken-lunch-special');
 assert.ok(fries);assert.ok(chicken);
 assert.match(fries.components,/shape.*not specified/i);
 assert.match(chicken.components,/wing and thigh.*drum and breast.*breast and wing.*thigh and drum/i);
 assert.match(chicken.components,/no biscuit, sauce or side specified/i);
 for(const d of [fries,chicken]){assert.equal(d.menuSection,'Lunch Special');assert.equal(d.service,'Monday–Friday special (Open–3 PM)');}
 const ui=await mount('?family=Wine&dish=fried-chicken-lunch-special');
 try{
  assert.equal(ui.$('#dishSelect').value,'fried-chicken-lunch-special');
  assert.equal(ui.$('#resultCount').textContent,'4 profiles');
  assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId).sort(),['laurent-perrier-brut-champagne','moet-chandon','opera-prima','perrier-jouet']);
 }finally{ui.close();}
});
