import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#foodProgramQueryJump';
function submit(u,words){const input=u.$('#searchInput');input.value=words;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump).textContent;}
test('exact dish price preview preserves separate service, printed portion and date before opening',async()=>{
 const u=await mount('?family=Wine&dish=crab-benedict');try{
 const gumbo=submit(u,'How much is Gumbo Ya Ya?');assert.match(gumbo,/Recorded regular prices.*Gumbo Ya Ya.*Lunch.*\$11\.99 small.*\$21\.99 large.*Dinner.*\$12\.99 small.*\$22\.99 large.*not cup\/bowl equivalence.*checked 2026-12-26.*confirm current service/i);assert.equal(u.$('#dishSelect').value,'crab-benedict');
 const oysters=submit(u,'How much is Raw Oysters?');assert.match(oysters,/Lunch.*\$15\.99 half dozen.*\$24\.99 dozen.*Dinner.*\$16\.99 half dozen.*\$24\.99 dozen.*not per-oyster special price/i);
 const toast=submit(u,'How much is Avocado Toast?');assert.match(toast,/Brunch.*\$20.*Optional 2 bacon pieces \+\$3, not included in base/i);
 const missing=submit(u,'How much is Cajun Fries (You Pick 2)?');assert.match(missing,/No recorded regular price/);assert.doesNotMatch(missing,/\$\d/);assert.equal(u.$('#dishSelect').value,'crab-benedict');
 }finally{u.close();}
});
test('brief recorded dish components are visible without inferring complete recipe, special preparation or allergen status',async()=>{
 const u=await mount('?dish=gumbo');try{
 const corn=submit(u,"What's in Famous Cornbread?");assert.match(corn,/Recorded Famous Cornbread menu detail.*Cornbread with honey butter.*Lunch \/ Dinner.*confirm preparation/i);assert.doesNotMatch(corn,/molasses/i);
 const fries=submit(u,"What's in Cajun Fries (You Pick 2)?");assert.match(fries,/Listed as Cajun Fries; shape, seasoning and preparation not specified/i);
 const long=submit(u,"What's in Crabcake Benedict?");assert.match(long,/Recorded Crabcake Benedict menu detail/);assert.match(long,/read full description/i);assert.doesNotMatch(long,/poached eggs/);u.click(jump);await until(()=>u.$('#dishLookupResults [data-dish="crab-benedict"]'));assert.equal(u.win.document.querySelectorAll('#dishLookupResults [data-dish]').length,1);assert.match(u.$('#dishLookupResults').textContent,/poached eggs/);assert.equal(u.$('#dishSelect').value,'gumbo');
 }finally{u.close();}
});
