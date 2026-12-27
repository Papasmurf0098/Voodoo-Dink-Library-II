import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
function submit(u,q){const input=u.$('#searchInput');input.value=q;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('counted pairing and recipe-reference questions remain one native action with complete qualifiers and emphasized existing count phrase',async()=>{
 const u=await mount();try{
 for(const [q,id,phrase,scope] of [['What bourbon pairs with Cajun Ribeye?','#pairingQuestionJump','7 reviewed Bourbon pairings','select Whiskey family and Bourbon category'],['Which cocktails contain orgeat?','#ingredientQuestionJump','recorded ingredient word match','not allergen verification'],['Which original cocktail builds use orgeat?','#ingredientQuestionJump','original training ingredient word match','not allergen verification']]){
  submit(u,q);const b=u.$(id);assert.equal(b.tagName,'BUTTON');assert.equal(b.classList.contains('direct-answer'),true);assert.ok(b.querySelector('.direct-answer-value').textContent.includes(phrase));assert.match(b.textContent,new RegExp(scope));assert.match(b.textContent,/keep other (?:drink )?filters/);assert.equal(b.querySelectorAll('button,a,input').length,0);assert.equal(b.querySelectorAll('strong').length,1);
 }
 }finally{u.close();}
});
test('incompatible scoped answers are not presented as counted results',async()=>{
 const u=await mount('?family=Wine');try{
 for(const [q,id] of [['What bourbon pairs with Cajun Ribeye?','#pairingQuestionJump'],['What cocktails use orgeat?','#ingredientQuestionJump']]){submit(u,q);const b=u.$(id);assert.equal(b.disabled,true);assert.match(b.textContent,/outside.*filters/);assert.equal(b.querySelector('.direct-answer-value'),null);}
 }finally{u.close();}
});
