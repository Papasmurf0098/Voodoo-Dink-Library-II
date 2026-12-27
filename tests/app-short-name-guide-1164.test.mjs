import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
const examples=[
 ['Which has higher proof Weller or Bernheim?','#comparisonFirstNameChoices'],
 ['How much is Watermelon?','#menuPriceNameChoices'],
 ['Does Meiomi Pinot Noir go with oysters?','#menuPriceNameChoices'],
 ['Which beers under $8 pair with oysters?','#menuPriceNameChoices']
];
test('the existing guide explains explicit short-name choices and return without adding another main topic',async()=>{
 const u=await mount('?menu=listed');try{const h=u.$('#searchQuestionHelp');const main=[...h.querySelectorAll('[data-action="search-question-group"]')];assert.equal(main.length,3);
 for(const [q,group] of examples){u.click('#searchQuestionHelp summary');assert.match(h.textContent,/short names.*choose.*exact.*no guessing/i);const nav=[...h.querySelectorAll('[data-action="search-question-subtopic"]')].find(b=>b.textContent==='Short names & dishes');assert.ok(nav);const before=u.win.location.href;nav.click();assert.equal(u.win.document.activeElement.id,'searchQuestionSubtopic7Title');assert.equal(u.win.location.href,before);
 const section=u.$('#searchQuestionSubtopic7Title').parentElement;assert.match(section.textContent,/Choose another name/i);const example=[...section.querySelectorAll('[data-action="search-question-example"]')].find(b=>b.textContent===q);assert.ok(example);assert.ok(Number(example.dataset.example)>=42);example.click();assert.equal(h.open,false);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$(group).hidden,false);assert.equal(u.win.document.activeElement,u.$(group+' button'));assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);assert.equal(u.$('#drinkQuestionJump').hidden,true);
 }
 }finally{u.close();}
});
