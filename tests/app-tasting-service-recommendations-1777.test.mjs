import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn';
async function resolve(q){const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(q));try{
 await until(()=>!u.$(jump).hidden);const b=u.$(jump),origin=u.win.location.href,dataset={...b.dataset};assert.equal(b.disabled,false,q);
 u.click(jump);const selection={dish:u.$('#dishSelect').value,second:u.$('#tablePairingSelect').value,q:u.$('#searchInput').value,params:new URL(u.win.location.href).search};
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$('#dishSelect').value,'burger');return{dataset,selection};
 }finally{u.close();}}
test('recommendation requests with an explicit tasting stage translate into the exact supported tasting and price/strength pairing scope',async()=>{
 const pairs=[
 ['Recommend bourbons with vanilla on the palate for Filet','Which bourbons have vanilla on the palate and pair with Filet'],
 ['Suggest bourbons with vanilla in independent aroma notes for Filet and Pear & Pecan Salad','Which bourbons have vanilla in independent aroma notes and pair with Filet and Pear & Pecan Salad'],
 ['Suggest beers under $8 with citrus on the palate for Chicken and Biscuit and Famous Cornbread','Which beers under $8 have citrus on the palate and pair with Chicken and Biscuit and Famous Cornbread'],
 ['Recommend bourbons under 100 proof with vanilla on the palate for Filet','Which bourbons under 100 proof have vanilla on the palate and pair with Filet'],
 ['What is a good cocktail with blackberry on the palate for Brick Oven Roasted Chicken?','Which cocktail have blackberry on the palate and pair with Brick Oven Roasted Chicken']
 ];for(const[q,canonical]of pairs)assert.deepEqual(await resolve(q),await resolve(canonical),q);
});
test('tasting recommendation requires a supported positive exact stage, not inferred ingredients, absence, rank or dietary clearance',async()=>{
 for(const q of ['Recommend wines with no oak on the palate for Filet','Recommend bourbon with vanilla for Filet','Recommend the best bourbon with vanilla on the palate for Filet','Recommend cocktails with peanut allergy for Filet','Suggest bourbons with vanilla or caramel on the palate for Filet','Recommend wine with vanilla on palate for Filet or Pear & Pecan Salad']){
  const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true,q);}finally{u.close();}
 }
});
test('partial dish choice retains explicit taste-stage and price limits; recipe expectations stay qualified',async()=>{
 const q='Recommend beers under $8 with citrus on the palate for oysters',u=await mount('?menu=listed&q='+encodeURIComponent(q));try{
  await until(()=>!u.$('#menuPriceNameChoices').hidden);const origin=u.win.location.href,b=u.$('#menuPriceNameChoices [data-choice-id="frenchmen-fried-oysters"]');assert.ok(b);b.click();await until(()=>!u.$(jump).hidden);
  assert.equal(u.$(jump).dataset.dish,'frenchmen-fried-oysters');assert.match(u.$(jump).dataset.budget,/under \$8.*citrus on the palate/i);
  u.click('#nameChoiceReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
 const v=await mount('?menu=listed&q='+encodeURIComponent('Recommend cocktails with blackberry on the palate for Brick Oven Roasted Chicken'));try{await until(()=>!v.$(jump).hidden);assert.match(v.$(jump).textContent,/recipe or style expectations, not confirmed tastings/i);v.click(jump);assert.match(v.$('#catalogDeck .card-tasting-match').textContent,/Ingredient-based expectation.*Palate.*blackberry/is);}finally{v.close();}
});
