import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const examples=[
 ['Study finish of Monkey Shoulder and The Glenlivet 12 Year','study-start'],
 ['Study original glass and garnish for The Big Lebowski and Turbo Lover Espresso Martini','study-start-build-field'],
 ["Study pairings for Monkey Shoulder and Maker's Mark with Brick Oven Roasted Chicken",'study-start-pairing'],
 ['Study prices of Bellini and Aperol Spritz','study-start-price'],
 ['Study proof of Bernheim Original Wheat Whiskey and Mellow Corn','study-start-strength-source']
];
test('the existing guide offers a bounded named-study topic with working examples for exact source workflows',async()=>{
 const u=await mount();try{const help=u.$('#searchQuestionHelp');for(const [words,action] of examples){
   u.click('#searchQuestionHelp summary');const nav=[...help.querySelectorAll('[data-action="search-question-subtopic"]')].find(b=>b.textContent==='Two-drink study');assert.ok(nav);const route=u.win.location.href;nav.click();const section=u.$('#searchQuestionSubtopic6Title');assert.equal(u.win.document.activeElement,section);assert.equal(u.win.location.href,route);
   const example=[...section.parentElement.querySelectorAll('[data-action="search-question-example"]')].find(b=>b.textContent===words);assert.ok(example,words);example.click();assert.equal(help.open,false);assert.equal(u.$('#searchInput').value,words);const start=u.$('[data-action="'+action+'"]');assert.equal(start.hidden,false,words);assert.equal(start.disabled,false,words);assert.equal(u.win.document.activeElement,start);assert.equal(u.$('#studyAnswer'),null);assert.match(u.$('#drinkQuestionJump').textContent,/Answers hidden/);assert.match(u.$('#drinkQuestionJump').textContent,/Open references instead/);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
  }}finally{u.close();}
});
test('named-study example preserves public filter and explicitly offers recovery, never auto-starting',async()=>{
 const u=await mount('?family=Wine&menu=listed');try{u.click('#searchQuestionHelp summary');const example=[...u.$('#searchQuestionHelp').querySelectorAll('[data-action="search-question-example"]')].find(b=>b.textContent===examples[3][0]);assert.ok(example);example.click();assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');assert.equal(u.win.document.activeElement.id,'drinkQuestionFilterRecovery');assert.match(u.$('#drinkQuestionFilterRecovery').textContent,/study options/);u.click('#drinkQuestionFilterRecovery');await until(()=>!u.$('[data-action="study-start-price"]').hidden);assert.equal(u.win.document.activeElement.dataset.action,'study-start-price');assert.equal(u.$('#studyAnswer'),null);}finally{u.close();}
});
