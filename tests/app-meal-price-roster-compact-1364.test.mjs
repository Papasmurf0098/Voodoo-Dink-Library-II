import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'))),query='Which dishes cost more at dinner than lunch?';
test('same-dish meal price roster is a compact scan only; eight exact rows retain all compared amounts and links, details remain one tap away',async()=>{
 const u=await mount('?q='+encodeURIComponent(query));try{
 await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
 const cards=[...u.win.document.querySelectorAll('#dishLookupResults .dish-lookup-choice')];
 assert.deepEqual(cards.map(c=>c.dataset.dish),['bbq-shrimp','blackened-chicken-po-boy','roast-chicken','caesar','carbonara','cajun-crab-hushpuppies','ribeye','cajun-tomahawk']);
 const chars=cards.reduce((n,c)=>n+c.textContent.trim().length,0);
 assert.ok(chars<1400,'compact scan visible text characters: '+chars);
 for(const c of cards){assert.match(c.textContent,/Lunch \$.*Dinner \$.*Dinner \$.*higher/is);assert.equal(c.getAttribute('aria-describedby'),'dishMealPriceRosterScope');assert.ok(c.classList.contains('dish-meal-roster-card'));assert.ok(!c.textContent.includes(food.find(d=>d.id===c.dataset.dish).components));}
 assert.match(u.$('#dishMealPriceRosterScope').textContent,/Select a dish for.*recorded components.*pairings/i);
 u.click('#dishLookupResults [data-dish="caesar"]');assert.equal(u.$('#dishSelect').value,'caesar');assert.ok(u.$('#selectedDish').textContent.includes(food.find(d=>d.id==='caesar').components));assert.match(u.$('#selectedDish').textContent,/Lunch \$14\.99.*Dinner \$15\.99/is);
 }finally{u.close();}
});
test('ordinary recorded wording lookup still shows full description in each matching card',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which dinner dishes list shrimp?'));try{
 await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
 const card=u.$('#dishLookupResults [data-dish="bbq-shrimp"]');assert.ok(card.textContent.includes(food.find(d=>d.id==='bbq-shrimp').components));assert.ok(!card.classList.contains('dish-meal-roster-card'));
 }finally{u.close();}
});
