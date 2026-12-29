import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(u,words){const input=u.$('#searchInput');input.value=words;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump).textContent;}
test('known regular price preview answers immediately with printed unit and service window; no group inference',async()=>{
 const u=await mount();try{
 assert.match(submit(u,'How much is Bourbon Peach Tea?'),/Recorded regular price.*Bourbon Peach Tea.*\$13\.99.*Cocktails.*confirm current price/i);
 const brunch=submit(u,'How much is Mimosa?');assert.match(brunch,/\$18 per person.*Brunch.*Bottomless.*2-hour limit.*confirm current price/i);assert.doesNotMatch(brunch,/17\.99/);
 const none=submit(u,'How much is Meiomi Pinot Noir?');assert.match(none,/No recorded regular price/);assert.doesNotMatch(none,/\$\d/);
 const multiple=submit(u,'How much is Frozen Bourbon Milk Punch?');assert.match(multiple,/2 recorded placements/i);assert.doesNotMatch(multiple,/\$\d/);
 assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 }finally{u.close();}
});
test('strength preview shows scoped numeric reference only, never a calculated cocktail or unverified vintage strength',async()=>{
 const u=await mount();try{
 const known=submit(u,'How strong is Monkey Shoulder?');assert.match(known,/Reference ABV.*Monkey Shoulder.*40\.0% ABV.*check bottle/i);assert.doesNotMatch(known.split('Alternate market lists')[0],/43%/);assert.match(known,/Alternate market lists 43% ABV.*86 proof \(Virginia ABC\).*check label/i);assert.equal((known.match(/43% ABV/g)||[]).length,1);
 for(const [words,qualifier] of [['How strong is Black Magic Lemonade?',/Recipe dependent/],['How strong is Darioush Signature Cabernet Sauvignon?',/Vintage \/ label needed/]]){const unknown=submit(u,words);assert.match(unknown,qualifier);assert.doesNotMatch(unknown,/\d+(?:\.\d+)?%/);}const vintage=submit(u,'How strong is Meiomi Pinot Noir?');assert.match(vintage,/Vintage \/ label needed.*2017 Meiomi Pinot Noir.*13\.7% ABV.*documented vintage only; check bottle/i);assert.doesNotMatch(vintage,/\d+(?:\.\d+)? proof/);assert.equal((vintage.match(/13\.7% ABV/g)||[]).length,1);
 assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 }finally{u.close();}
});
test('a recorded beer menu-strength conflict is prominent in the at-a-glance answer',async()=>{
 const u=await mount('?family=Beer');try{const text=submit(u,'How strong is Bud Light?');assert.match(text,/Reference ABV.*Bud Light.*4\.2% ABV.*menu differs.*check served.*(?:bottle|keg)/i);assert.doesNotMatch(text,/5%/);}finally{u.close();}
});
