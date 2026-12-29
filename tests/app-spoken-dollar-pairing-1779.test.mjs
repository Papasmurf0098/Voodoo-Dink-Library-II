import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn';
async function lookup(q){const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);const b=u.$(jump),data={...b.dataset},origin=u.win.location.href;assert.equal(b.disabled,false,q);u.click(jump);const landing=u.win.location.search;u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);return {data,landing};}finally{u.close();}}
test('explicit numeric dollar wording in dictated service pairing questions retains exact real price constraint and original wording',async()=>{
 const rows=[
 ['Recommend beers under 8 dollars for Frenchmen Fried Oysters','Recommend beers under $8 for Frenchmen Fried Oysters'],
 ['Suggest beers for Frenchmen Fried Oysters under 7.50 dollars','Suggest beers for Frenchmen Fried Oysters under $7.50'],
 ['What is a good wine between 8 and 15 dollars for Filet?','What is a good wine between $8 and $15 for Filet?'],
 ['Which beers under 8 US dollars pair with Frenchmen Fried Oysters?','Which beers under $8 pair with Frenchmen Fried Oysters?'],
 ['Suggest beers under 8 dollars with citrus on the palate for Chicken and Biscuit and Famous Cornbread','Suggest beers under $8 with citrus on the palate for Chicken and Biscuit and Famous Cornbread'],
 ['Recommend brunch cocktails under 20 dollars listing the exact phrase Champagne Brut for Crabcake Benedict and Chicken and Waffles','Recommend brunch cocktails under $20 listing the exact phrase Champagne Brut for Crabcake Benedict and Chicken and Waffles']
 ];for(const[q,canonical]of rows)assert.deepEqual(await lookup(q),await lookup(canonical),q);
});
test('ambiguous currency, negative or overprecise amounts, tax and per-person requests do not become ordinary prices',async()=>{
 for(const q of ['Recommend wine under 8 Canadian dollars for Filet','Suggest wine under -8 dollars for Filet','Suggest wine under 8.999 dollars for Filet','Recommend wine under 8 euros for Filet','Suggest wine under 8 dollars with tax for Filet','Recommend wine under 8 dollars per person for Filet','Recommend the best wine under 8 dollars for Filet']){
  const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true,q);}finally{u.close();}
 }
});
test('partial exact dish choice keeps converted USD scope and restores the original spoken dollar phrase',async()=>{
 const q='Recommend a wine under 15 dollars for oysters',u=await mount('?menu=listed&q='+encodeURIComponent(q));try{const group='#menuPriceNameChoices';await until(()=>!u.$(group).hidden);const origin=u.win.location.href;
 const b=u.$(group).querySelector('[data-choice-id="raw-oysters"]');assert.ok(b);b.click();await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.budget,'under $15');assert.equal(u.$(jump).dataset.dish,'raw-oysters');u.click('#nameChoiceReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
