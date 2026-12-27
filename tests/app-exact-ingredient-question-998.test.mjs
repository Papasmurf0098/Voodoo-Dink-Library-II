import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
test('explicit ingredient question excludes prefix-only evidence such as blood versus Bloody Mary',async()=>{
 const u=await mount();try{
 const input=u.$('#searchInput');input.value='Which cocktails contain blood?';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));const b=u.$('#ingredientQuestionJump');assert.match(b.textContent,/1 exact recorded ingredient word match/);
 u.click('#ingredientQuestionJump');assert.equal(u.$('#resultCount').textContent,'1 profile');assert.match(u.$('#catalogDeck').textContent,/Voodoo Child/);assert.doesNotMatch(u.$('#catalogDeck').textContent,/Endless Bloody Mary|Shakey/);assert.match(u.$('#ingredientSearchNote').textContent,/exact words/i);u.click('#ingredientQuestionReturn');await until(()=>u.$('#searchInput').value==='Which cocktails contain blood?');
 }finally{u.close();}
});
test('ordinary unquoted ingredient search retains prior word-start behavior',async()=>{
 const u=await mount('?ingredients=1&family=Cocktail&q=blood');try{assert.equal(u.$('#resultCount').textContent,'3 profiles');assert.match(u.$('#catalogDeck').textContent,/Endless Bloody Mary/);assert.doesNotMatch(u.$('#ingredientSearchNote').textContent,/exact words/i);}finally{u.close();}
});
test('original training ingredient question removes prefix-only Bloody record, but manual training search remains unchanged',async()=>{
 const u=await mount();try{const input=u.$('#searchInput');input.value='Which original cocktail builds use blood?';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));assert.match(u.$('#ingredientQuestionJump').textContent,/1 exact original training ingredient word match/);u.click('#ingredientQuestionJump');assert.equal(u.$('#resultCount').textContent,'1 profile');assert.match(u.$('#catalogDeck').textContent,/Voodoo Child/);assert.doesNotMatch(u.$('#catalogDeck').textContent,/Shakey/);assert.match(u.$('#ingredientSearchNote').textContent,/Exact words in original training Ingredients/);input.value='blood';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(u.$('#resultCount').textContent,'2 profiles');assert.match(u.$('#catalogDeck').textContent,/Shakey/);}finally{u.close();}
});
