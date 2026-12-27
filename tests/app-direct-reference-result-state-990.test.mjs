import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
function submit(u,q){const input=u.$('#searchInput');input.value=q;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('exact source-only answers distinguish reference from zero product results and remove redundant empty card',async()=>{
 const u=await mount();try{
 for(const [q,label,action] of [['How much is Mimosa?','Exact drink reference','#drinkQuestionJump'],['What is Monkey Shoulder?','Exact drink reference','#drinkQuestionJump'],['How much is Gumbo Ya Ya?','Exact menu reference','#foodProgramQueryJump'],['What is bourbon?','General style guide','#styleQuestionJump']]){
  submit(u,q);assert.equal(u.$('#resultCount').textContent,label);assert.match(u.$('.stage-summary').textContent,new RegExp(label));assert.ok(u.$('.stage-summary').textContent.includes(q));assert.equal(u.$('#catalogDeck').textContent.trim(),'');assert.equal(u.$(action).hidden,false);assert.equal(u.win.document.activeElement.id,action.slice(1));
 }
 }finally{u.close();}
});
test('ordinary search counts, incompatible exact query and menu program zero remain real product counts',async()=>{
 const u=await mount('?family=Wine');try{
 submit(u,'Meiomi Pinot Noir');assert.match(u.$('#resultCount').textContent,/^[1-9]\d* profiles?$/);
 submit(u,'How much is Black Magic Lemonade?');assert.equal(u.$('#resultCount').textContent,'0 profiles');assert.equal(u.$('#drinkQuestionFilterNotice').hidden,false);
 submit(u,'Happy Hour oysters');assert.equal(u.$('#resultCount').textContent,'0 profiles');assert.equal(u.$('#foodProgramQueryJump').hidden,false);
 }finally{u.close();}
});
test('editing a source-only question immediately clears its stale ready status before debounce',async()=>{
 const u=await mount();try{submit(u,'How much is Mimosa?');assert.equal(u.$('#resultCount').textContent,'Exact drink reference');const input=u.$('#searchInput');input.value='How much is Mi';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$('#drinkQuestionJump').hidden,true);assert.equal(u.$('#resultCount').textContent,'Searching…');assert.doesNotMatch(u.$('.stage-summary').textContent,/Exact drink reference/);}finally{u.close();}
});
