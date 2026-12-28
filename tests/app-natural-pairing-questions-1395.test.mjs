import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn';
test('natural spoken dish requests retain the exact category, reviewed dish and original question on return',async()=>{
 for(const q of ['What bourbon goes with the filet?','Which bourbons pair well with Filet?','Which bourbons would go well with the Filet?']){
  const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);const origin=u.win.location.href;assert.equal(u.$(jump).dataset.count,'9');assert.equal(u.$(jump).dataset.pairingCategory,'Bourbon');u.click(jump);assert.equal(u.$('#dishSelect').value,'filet');assert.equal(new URL(u.win.location.href).searchParams.get('category'),'Bourbon');u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'burger');assert.equal(u.$('#searchInput').value,q);}finally{u.close();}
 }
});
test('spoken numeric, compound and price scopes preserve exact conditions and both dish identities',async()=>{
 const rows=[['What bourbon under 100 proof goes with the filet?','5','under 100 proof'],['Which bourbons under 100 proof have vanilla on the palate and pair well with the Filet?','1','Which bourbons under 100 proof have vanilla on the palate?'],['Which bourbons under 100 proof would pair well with the Filet and the Pear & Pecan Salad?','5','under 100 proof']];
 for(const [q,count,budget]of rows){const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.count,count);u.click(jump);assert.equal(u.$('#searchInput').value,budget);assert.equal(u.$('#dishSelect').value,'filet');if(q.includes('Salad'))assert.equal(u.$('#tablePairingSelect').value,'pear');}finally{u.close();}}
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which beers under $8 would go well with the Frenchmen Fried Oysters?'));try{await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.budget,'under $8');u.click(jump);assert.equal(u.$('#searchInput').value,'under $8');assert.equal(u.$('#dishSelect').value,'frenchmen-fried-oysters');}finally{u.close();}
});
test('definite articles do not auto-select an ambiguous partial dish, and negative or disjunctive advice is not inferred',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('What wine would go well with the oysters?'));try{await until(()=>!u.$('#menuPriceNameChoices').hidden);assert.equal(u.$(jump).hidden,true);assert.ok([...u.$('#menuPriceNameChoices').querySelectorAll('button')].some(b=>b.textContent==='Food · Raw Oysters'));}finally{u.close();}
 for(const q of ['Which bourbons do not pair well with the Filet?','Which bourbons pair well with Filet or Pear & Pecan Salad?','Which bourbons and wine pair well with Filet?']){const v=await mount('?menu=listed&q='+encodeURIComponent(q));try{assert.equal(v.$(jump).hidden,true);}finally{v.close();}}
});
test('literal article in a catalog name takes precedence over conversational article removal',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('What pairs with The Elvis?'));try{await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.dish,'elvis');assert.equal(u.$(jump).dataset.count,'20');}finally{u.close();}
});
