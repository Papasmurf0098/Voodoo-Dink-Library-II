import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn';
const path=q=>'?menu=listed&dish=burger&q='+encodeURIComponent(q);
async function result(q){const u=await mount(path(q));try{await until(()=>!u.$(jump).hidden);const b=u.$(jump),origin=u.win.location.href,scope={dish:b.dataset.dish,second:b.dataset.second,family:b.dataset.family,category:b.dataset.pairingCategory,count:b.dataset.count,na:b.dataset.nonalcoholic,section:b.dataset.menuSection};
 assert.match(b.textContent,/Show .* for/i);assert.doesNotMatch(b.textContent,/best|top ranked/i);
 u.click(jump);const route=new URL(u.win.location.href),selection={family:route.searchParams.get('family'),category:route.searchParams.get('category'),menu:route.searchParams.get('menu'),strength:route.searchParams.get('strength'),dish:u.$('#dishSelect').value,second:u.$('#tablePairingSelect').value};
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$('#dishSelect').value,'burger');return{scope,selection};
 }finally{u.close();}}
test('spoken recommendation and pairing-for forms match the existing exact reviewed pairing question, not a new rank',async()=>{
 const cases=[
 ['Recommend a wine for Filet','Which wines pair with Filet?'],
 ['What’s a good wine pairing for the Filet?','Which wines pair with Filet?'],
 ['What is a good wine for Filet?','Which wines pair with Filet?'],
 ['Can you recommend a wine for Filet?','Which wines pair with Filet?'],
 ['Suggest a good bourbon for the Filet','Which bourbons pair with Filet?'],
 ['Suggest a bourbon for the Filet','Which bourbons pair with Filet?'],
 ['Cocktail pairings for Voodoo Krewe Snapper','Which cocktails pair with Voodoo Krewe Snapper?'],
 ['Recommend non-alcoholic drinks for Raw Oysters','Which non-alcoholic drinks pair with Raw Oysters?'],
 ['Suggest drinks for Raw Oysters and Voodoo Krewe Snapper','Which drinks pair with Raw Oysters and Voodoo Krewe Snapper?']
 ];
 for(const [q,canonical] of cases)assert.deepEqual(await result(q),await result(canonical),q);
});
test('recommendation aliases preserve ambiguity and reject unsupported constraints or disjunctive advice',async()=>{
 const u=await mount(path('Recommend a wine for oysters'));try{
  await until(()=>!u.$('#menuPriceNameChoices').hidden);assert.equal(u.$(jump).hidden,true);
  assert.ok([...u.$('#menuPriceNameChoices').querySelectorAll('button')].some(b=>b.textContent==='Food · Raw Oysters'));
 }finally{u.close();}
 for(const q of ['Recommend wine for Filet or Pear & Pecan Salad','Recommend wine for Filet under €5','Recommend wine under $-1 for Filet','Recommend bourbon without alcohol for Filet','Recommend a drink for an unknown private phrase','Recommend the best wine for Filet','What is a good price for Filet?']){
  const v=await mount(path(q));try{assert.equal(v.$(jump).hidden,true,q);}finally{v.close();}
 }
});
test('choosing an ambiguous dish retains requested wine family and original recommendation, while conflicting filters stay unchanged',async()=>{
 const original='Recommend a wine for oysters',u=await mount(path(original));try{
  await until(()=>!u.$('#menuPriceNameChoices').hidden);const origin=u.win.location.href;
  const choice=u.$('#menuPriceNameChoices [data-choice-id="raw-oysters"]');assert.ok(choice);choice.click();await until(()=>!u.$(jump).hidden);
  assert.equal(u.$(jump).dataset.dish,'raw-oysters');assert.match(u.$('#searchInput').value,/Wine pair with Raw Oysters/i);
  u.click('#nameChoiceReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,original);
 }finally{u.close();}
 const q='Recommend a bourbon for Filet',v=await mount('?family=Wine&menu=listed&dish=burger&q='+encodeURIComponent(q));try{
  await until(()=>!v.$(jump).hidden);assert.equal(v.$(jump).disabled,true);assert.match(v.$(jump).textContent,/outside current.*filters/i);
  assert.equal(v.$('#dishSelect').value,'burger');assert.equal(new URL(v.win.location.href).searchParams.get('family'),'Wine');
 }finally{v.close();}
});
