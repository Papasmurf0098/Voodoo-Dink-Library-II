import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const by=id=>food.find(d=>d.id===id), expected=[
 ['hanger-steak','8 oz bone-in','$30.99','$34.99'],
 ['ribeye','16 oz bone-in','$54.99','$64.99'],
 ['filet','8 oz','$49.99','$49.99'],
 ['cajun-tomahawk','38 oz','$125.99','$149.99'],
 ['fried-chicken','4 pieces','$19.99','$24.99']
];
test('five exact regular menu servings retain original price placement and dated source, never leak into special or other menu rows',()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/regular-food-serving-2026-12-28.json',root),'utf8'));
 assert.equal(ledger.distinct,5);assert.equal(ledger.placements,10);assert.deepEqual(ledger.items.map(x=>[x.id,x.listedServing,x.Lunch,x.Dinner]),expected);
 for(const [id,text,lunch,dinner] of expected){
  const d=by(id);
  for(const [meal,price] of [['Lunch',lunch],['Dinner',dinner]]){
   const rate=cat.getPublishedRegularDishRate(d,meal);
   assert.equal(rate.rate,price);assert.equal(rate.portion,null);
   assert.deepEqual(rate.listedServing,{text,checkedAt:'2026-12-28',sourceUrl:'https://voodoobayou.com/menu/'});
  }
  for(const meal of ['Brunch','program:prime-rib-thursday','program:you-pick-2'])assert.equal(cat.getPublishedRegularDishRate(d,meal),null);
  assert.equal(cat.getPublishedRegularDishRate({...d,sourceUrl:'https://example.com'},'Lunch'),null);
 }
 assert.equal(cat.getPublishedRegularDishRate(by('fried-chicken-lunch-special'),'Lunch'),null);
 assert.equal(cat.getPublishedRegularDishRate(by('wings'),'Lunch').listedServing,undefined);
 assert.deepEqual(cat.compareDishRegularPrices(by('filet'),by('ribeye'),'Dinner').comparisons,[{label:'listed base amount',firstCents:4999,secondCents:6499,differenceCents:1500}]);
 const special=cat.getPublishedDishLookupRate(by('cajun-tomahawk'),'','program:prime-rib-thursday');
 assert.equal(special.rate,'$99');assert.doesNotMatch(special.detail,/38 oz/);assert.match(special.detail,/not restated/i);
});
test('exact regular dish price reader and paired dish comparison show separately dated listed portions without claiming kitchen weights',async()=>{
 let u=await mount('?dish=cajun-tomahawk&q='+encodeURIComponent('How much is Cajun Tomahawk?'));try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);
  assert.match(u.$('#foodProgramQueryJump').textContent,/125\.99.*149\.99.*38 oz/is);
  u.click('#foodProgramQueryJump');
  const selected=u.$('#selectedDish');
  assert.match(u.$('#dishNamedPriceReference').textContent,/Listed regular portion: 38 oz.*2026-12-28/is);
  assert.match(selected.textContent,/Lunch \$125\.99.*Dinner \$149\.99.*Listed regular portion: 38 oz.*2026-12-28/is);
  assert.match(selected.querySelector('.dish-service-evidence').textContent,/\$99.*cut size.*not restated/is);
  assert.doesNotMatch(selected.querySelector('.dish-service-evidence').textContent,/38 oz/);
 }finally{u.close();}
 u=await mount('?q='+encodeURIComponent('Which is cheaper at dinner: Filet or Cajun Ribeye?'));try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
  const panel=u.$('#dishNamedPriceReference');const sections=panel.querySelectorAll('section');
  assert.match(sections[0].textContent,/Filet.*49\.99.*Listed regular portion: 8 oz.*2026-12-28/is);
  assert.doesNotMatch(sections[0].textContent,/bone-in|boneless/i);
  assert.match(sections[1].textContent,/Cajun Ribeye.*64\.99.*Listed regular portion: 16 oz bone-in/is);
  assert.match(panel.textContent,/Filet \$15\.00 lower.*not confirmation of equal serving size/is);
 }finally{u.close();}
});
