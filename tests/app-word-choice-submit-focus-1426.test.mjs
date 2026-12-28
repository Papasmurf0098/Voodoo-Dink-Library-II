import test from 'node:test';import assert from 'node:assert/strict';import{mount}from'./app-fixture.mjs';
const submit=(u,value)=>{u.$('#searchInput').value=value;u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));};
test('standalone positive choices lead the zero-result answer, keeping the exact tasting or ingredient scope visible',async()=>{
 const u=await mount();try{for(const [q,kind,scope]of [['Which bourbons have vanilla and raspberry on the palate?','tasting',/recorded palate.*not verified venue taste/i],['Which cocktails contain orgeat and espresso?','ingredient',/recorded ingredients.*not allergen verification/i],['Which original cocktail builds use orgeat and espresso?','ingredient',/original training.*not confirmed current recipe/i]]){submit(u,q);const group=u.$('#'+kind+'WordAlternatives');assert.equal(group.hidden,false);assert.equal(group.nextElementSibling,u.$('#'+kind+'QuestionJump'));assert.equal(u.win.document.activeElement,group.querySelector('button:not([hidden])'));assert.match(group.querySelector('span').textContent,scope);}}finally{u.close();}
});
test('a blocked choice or a positive full conjunction retains the original answer behavior',async()=>{
 const u=await mount();try{submit(u,'Which cocktails contain lemon and orgeat?');assert.equal(u.$('#ingredientWordAlternatives').hidden,true);assert.equal(u.win.document.activeElement,u.$('#ingredientQuestionJump'));}finally{u.close();}
});
