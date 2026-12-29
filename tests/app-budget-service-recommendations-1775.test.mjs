import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn';
async function resolve(q){const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(q));try{
 await until(()=>!u.$(jump).hidden);const b=u.$(jump),origin=u.win.location.href;
 assert.equal(b.disabled,false,q);
 const relevant={...b.dataset};u.click(jump);const selection={search:u.$('#searchInput').value,dish:u.$('#dishSelect').value,second:u.$('#tablePairingSelect').value,url:new URL(u.win.location.href).searchParams};
 const scope={query:selection.search,dish:selection.dish,table:selection.second,menu:selection.url.get('menu'),family:selection.url.get('family'),category:selection.url.get('category'),strength:selection.url.get('strength'),section:selection.url.get('section')};
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$('#dishSelect').value,'burger');
 return {relevant,scope};
 }finally{u.close();}}
test('recommendation aliases with explicit budget or strength keep exact existing scoped candidates, amounts and back navigation',async()=>{
 const pairs=[
 ['Recommend a wine under $15 for Filet','Which wine under $15 pairs with Filet'],
 ['What is a good wine for Filet under $5?','Which wine pair with Filet under $5'],
 ['Suggest beers for Frenchmen Fried Oysters under $8','Which beers pair with Frenchmen Fried Oysters under $8'],
 ['Can you recommend a bourbon under 100 proof for Filet?','Which bourbon under 100 proof pair with Filet'],
 ['Recommend brunch cocktails under $20 for Crabcake Benedict and Chicken and Waffles','Which brunch cocktails under $20 pair with Crabcake Benedict and Chicken and Waffles'],
 ['Suggest non-alcoholic drinks under $7 for Raw Oysters','Which non-alcoholic drinks under $7 pair with Raw Oysters'],
 ['Recommend beers under $7.50 for Frenchmen Fried Oysters','Which beers under $7.50 pair with Frenchmen Fried Oysters'],
 ['Suggest wines between $8 and $15 for Filet','Which wines between $8 and $15 pair with Filet']
 ];for(const [question,canonical] of pairs)assert.deepEqual(await resolve(question),await resolve(canonical),question);
});
test('invalid currency, rank, disjunction and unrecognized constraints are never silently broadened',async()=>{
 for(const q of ['Recommend wine under €5 for Filet','Suggest wines under $-1 for Filet','Recommend the best wines under $15 for Filet','Recommend a wine under $15 for Filet or Pear & Pecan Salad','Recommend the cheapest wine without alcohol for Filet']){
  const v=await mount('?menu=listed&q='+encodeURIComponent(q));try{assert.equal(v.$(jump).hidden,true,q);}finally{v.close();}
 }
});
test('partial dish recommendation retains the exact currency budget and source-return wording',async()=>{
 const q='Recommend a wine under $15 for oysters',u=await mount('?menu=listed&q='+encodeURIComponent(q));try{
  await until(()=>!u.$('#menuPriceNameChoices').hidden);const origin=u.win.location.href;
  assert.equal(u.$(jump).hidden,true);
  const b=u.$('#menuPriceNameChoices [data-choice-id="raw-oysters"]');assert.ok(b);b.click();await until(()=>!u.$(jump).hidden);
  assert.equal(u.$(jump).dataset.budget,'under $15');assert.equal(u.$(jump).dataset.dish,'raw-oysters');assert.match(u.$('#searchInput').value,/under \$15.*Raw Oysters/i);
  u.click('#nameChoiceReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
