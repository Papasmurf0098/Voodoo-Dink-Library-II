import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
test('direct named tasting lands on actual first tasting row, with both names, qualifications and all source palate lines instead of a screen of introductory controls',async()=>{
 const q='Compare tasting notes for Monkey Shoulder and Black Magic Lemonade',u=await mount('?q='+encodeURIComponent(q));try{
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='compareTastingStart');
  const heading=u.$('#compareTastingStart'),row=u.$('#comparePrimaryTasting');assert.equal(heading.closest('.compare-row'),row);assert.match(row.querySelector('.comparison-hint').textContent,/Palate.*not venue taste or ranking/i);
  const cells=[...row.querySelectorAll('.compare-columns > div')];assert.equal(cells.length,2);
  for(const [i,id] of ['monkey-shoulder','black-magic-lemonade'].entries()){const entry=entries.find(e=>e.id===id);assert.match(cells[i].textContent,new RegExp(entry.name));assert.ok(cells[i].textContent.includes(entry.tasting.flavor.join(' · ')));}
  assert.match(cells[1].textContent,/Ingredient-based expectation/);assert.match(u.$('#compareOutput').textContent,/Aroma.*Body.*Finish/s);
  assert.ok(u.$('.compare-name-row'));assert.equal(u.$('#profileCompare').open,true);assert.equal(u.$('#compareOutput').querySelectorAll('#compareTastingStart').length,1);
 }finally{u.close();}
});
test('ordinary comparison still uses existing general overview and all original palate rows',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare Monkey Shoulder and Black Magic Lemonade'));try{u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='compareHeading');assert.equal(u.$('#comparePrimaryTasting'),null);assert.ok([...u.$('#compareOutput').querySelectorAll('h4')].some(e=>e.textContent==='Palate'));}finally{u.close();}
});
