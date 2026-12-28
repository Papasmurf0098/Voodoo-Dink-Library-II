import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const choice='#pairingWordAlternatives button:not([hidden])';
test('primary house-recipe alternative explicitly identifies expected rather than independently tasted flavors before selection',async()=>{
 const q='Which cocktails have blackberry and molasses on the palate and pair with Brick Oven Roasted Chicken?',u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await until(()=>!u.$('#pairingQuestionJump').hidden);assert.match(u.$('#pairingQuestionJump').textContent,/0 reviewed/);const b=u.$(choice);assert.match(b.textContent,/blackberry only \(1 reviewed\).*recipe or style expectations/i);b.click();assert.match(u.$('#catalogDeck .card-tasting-match').textContent,/Ingredient-based expectation.*Palate.*blackberry/is);assert.match(u.$('#pairingQuestionReturn').textContent,/both tasting word groups/);}finally{u.close();}
});
test('independent alternatives retain explicit separate reviewed sample scope; primary bourbon alternatives do not gain an expectation label',async()=>{
 const q='Which bourbons have apple and vanilla in independent aroma notes and pair with Filet and Pear & Pecan Salad?',u=await mount('?menu=listed&q='+encodeURIComponent(q));try{assert.match(u.$(choice).textContent,/vanilla only \(3 shared\).*separate review samples/i);}finally{u.close();}
 const v=await mount('?menu=listed&q='+encodeURIComponent('Which bourbons have vanilla and pepper on the palate and pair with Filet and Pear & Pecan Salad?'));try{assert.doesNotMatch(v.$(choice).textContent,/recipe|separate review samples/i);}finally{v.close();}
});
test('existing guide explains single-group alternatives retain exact stage and both dishes before a deliberate selection',async()=>{
 const u=await mount('');try{u.click('#searchQuestionHelp summary');const text=u.$('#searchQuestionHelp').querySelectorAll('.search-question-group')[1].textContent;assert.match(text,/both word groups.*choose one.*same stage.*both dishes.*restore both/is);}finally{u.close();}
});
