import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
test('long drink guide offers bounded subtopic jumps without touching query, filters, or opening a profile',async()=>{
 const u=await mount('?family=Whiskey&dish=waffles&q=Monkey+Shoulder');try{
  const help=u.$('#searchQuestionHelp'),origin=u.win.location.href;u.click('#searchQuestionHelp summary');
  const main=[...help.querySelectorAll('[data-action="search-question-group"]')];assert.deepEqual(main.map(x=>x.textContent),['Menu and dishes','Pairing questions','Drink references']);main[2].click();assert.equal(u.win.document.activeElement.id,'searchQuestionGroup2Title');
  const jumps=[...help.querySelectorAll('[data-action="search-question-subtopic"]')];assert.deepEqual(jumps.map(x=>x.textContent),['Ingredients & recipes','Tasting notes','Strength & origin','Prices','Compare drinks','Menu availability','Two-drink study','Short names & dishes']);
  for(let i=0;i<jumps.length;i++){jumps[i].click();assert.equal(u.win.document.activeElement.id,'searchQuestionSubtopic'+i+'Title');assert.equal(u.win.location.href,origin);assert.equal(u.$('#searchInput').value,'Monkey Shoulder');assert.equal(u.$('#dishSelect').value,'waffles');}
  const ex=[...help.querySelectorAll('[data-action="search-question-example"]')];assert.equal(new Set(ex.map(x=>x.textContent)).size,ex.length);assert.equal(ex.length,50);const compare=ex.find(x=>x.textContent==="How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?");assert.ok(compare);compare.click();assert.equal(help.open,false);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);assert.equal(u.$('#drinkQuestionJump').dataset.unit,'pairing-compare');assert.equal(u.$('#dishSelect').value,'waffles');
 }finally{u.close();}
});
test('forged subtopic indices and a hidden guide never move focus or activate a search',async()=>{
 const u=await mount();try{const help=u.$('#searchQuestionHelp');u.click('#searchQuestionHelp summary');const b=help.querySelector('[data-action="search-question-subtopic"]');b.dataset.subtopic='4';b.click();assert.notEqual(u.win.document.activeElement.id,'searchQuestionSubtopic4Title');b.dataset.subtopic='0';u.click('[data-action="search-question-close"]');b.click();assert.equal(help.open,false);assert.equal(u.$('#searchInput').value,'');assert.equal(u.win.document.activeElement,help.querySelector('summary'));}finally{u.close();}
});
