import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getPublishedRegularDishRates,getRegularDishRecheck} from '../js/catalog.js';
const rows=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes.filter(d=>d.status==='listed');
const pairs=rows.map(dish=>({dish,rates:getPublishedRegularDishRates(dish)})).filter(({rates})=>rates.length===2&&rates.some(r=>r.service==='Lunch')&&rates.some(r=>r.service==='Dinner'));
function query(u,text){u.$('#searchInput').value=text;u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('every exact named ordinary two-meal price question retains original meal identity, rates, dates and copy scope',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters');try{
  const before=JSON.stringify(u.win.localStorage);let copies=0,text='';
  Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async value=>{copies++;text=value;}}});
  let rechecks=0;
  assert.equal(pairs.length,53);
  for(const {dish,rates} of pairs){
   const q='Compare prices of '+dish.name+' at lunch and '+dish.name+' at dinner';
   query(u,q);await until(()=>!u.$('#foodProgramQueryJump').hidden);
   assert.equal(u.$('#foodProgramQueryJump').dataset.kind,'dish-scoped-price-pair',dish.name);
   u.click('#foodProgramQueryJump');
   const panel=u.$('#dishNamedPriceReference'),cards=[...panel.querySelectorAll('.meal-price-comparison-card')];
   assert.equal(cards.length,2,dish.name);
   for(const [i,meal] of ['Lunch','Dinner'].entries()){
    const r=rates.find(r=>r.service===meal);assert.equal(cards[i].querySelector('h4').textContent,dish.name+' · '+meal+' regular',dish.name);
    assert.equal(cards[i].querySelector('.meal-price-amount').textContent,r.rate+' · price checked '+r.checkedAt,dish.name);
    assert.ok([...cards[i].querySelectorAll('a')].some(a=>a.getAttribute('href')===r.sourceUrl),dish.name);
   }
   const hasRecheck=Boolean(getRegularDishRecheck(dish));if(hasRecheck)rechecks++;
   assert.equal(panel.querySelectorAll('.dish-regular-recheck').length,hasRecheck?1:0,dish.name);
   assert.equal(u.$('#dishNamedReferenceCopyButton').getAttribute('aria-describedby'),'dishScopedPricePairScope',dish.name);
   assert.equal(u.$('#dishNamedReferenceCopyButton').getAttribute('aria-label'),'Copy menu price reference for '+dish.name+' · Lunch regular and '+dish.name+' · Dinner regular',dish.name);
   const prev=copies;u.click('#dishNamedReferenceCopyButton');await until(()=>copies===prev+1);
   for(const rate of rates)assert.ok(text.includes(dish.name+' · '+rate.service+' regular\n'+rate.rate+' · price checked '+rate.checkedAt),dish.name);
   assert.equal((text.match(/rechecked 2026-12-29/g)||[]).length,hasRecheck?1:0,dish.name);
   assert.doesNotMatch(text,/\?q=|\?dish=|family=|[?&]q=/,dish.name);
   assert.equal(u.$('#dishSelect').value,'raw-oysters',dish.name);assert.match(u.win.location.search,/family=Wine/,dish.name);
  }
  assert.equal(copies,53);assert.equal(rechecks,4);assert.equal(JSON.stringify(u.win.localStorage),before);
  console.log(JSON.stringify({twoMealDishes:pairs.length,exactMealRates:pairs.length*2,publicCopyActions:copies,combinedRechecks:rechecks}));
 }finally{u.close();}
});
test('all 11 ordinary Brunch listings compare independently with a known Dinner price; missing Brunch amount does not copy a partial answer',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters');try{
  const before=JSON.stringify(u.win.localStorage),dinnerDish=rows.find(d=>d.id==='voodoo-krewe-snapper'),dinner=getPublishedRegularDishRates(dinnerDish).find(r=>r.service==='Dinner');
  const brunches=rows.filter(d=>d.service==='Brunch'),copy='#dishNamedReferenceCopyButton';assert.equal(brunches.length,11);
  let writes=0,value='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{writes++;value=t;}}});
  for(const dish of brunches){
   const r=getPublishedRegularDishRates(dish).find(r=>r.service==='Brunch');
   query(u,'Compare prices of '+dish.name+' at brunch and '+dinnerDish.name+' at dinner');await until(()=>!u.$('#foodProgramQueryJump').hidden);
   assert.equal(u.$('#foodProgramQueryJump').dataset.kind,'dish-scoped-price-pair',dish.name);u.click('#foodProgramQueryJump');
   const [a,b]=u.$('#dishNamedPriceReference').querySelectorAll('.meal-price-comparison-card');assert.equal(a.querySelector('h4').textContent,dish.name+' · Brunch regular');assert.equal(b.querySelector('.meal-price-amount').textContent,dinner.rate+' · price checked '+dinner.checkedAt);
   assert.equal(a.querySelector('.dish-regular-recheck'),null);assert.match(b.querySelector('.dish-regular-recheck').textContent,/Dinner price unchanged · rechecked 2026-12-29/);
   if(r){
    assert.equal(a.querySelector('.meal-price-amount').textContent,r.rate+' · price checked '+r.checkedAt);
    const prev=writes;u.click(copy);await until(()=>writes===prev+1);assert.ok(value.includes(dish.name+' · Brunch regular\n'+r.rate+' · price checked '+r.checkedAt),dish.name);
    assert.ok(value.includes(dinnerDish.name+' · Dinner regular\n'+dinner.rate+' · price checked '+dinner.checkedAt),dish.name);
    assert.equal((value.match(/rechecked 2026-12-29/g)||[]).length,1);
   }else{
    assert.equal(dish.id,'watermelon');assert.match(a.querySelector('.meal-price-amount').textContent,/No recorded regular price|menu price needs recheck/);assert.equal(u.$('#dishNamedPriceCopy').hidden,true);
    assert.equal(u.$(copy).getAttribute('aria-describedby'),null);
   }
   assert.equal(u.$('#dishSelect').value,'raw-oysters');
  }
  assert.equal(writes,10);assert.equal(JSON.stringify(u.win.localStorage),before);
  console.log(JSON.stringify({brunchDishes:brunches.length,exactPublicCopies:writes,heldNoPrice:1}));
 }finally{u.close();}
});
