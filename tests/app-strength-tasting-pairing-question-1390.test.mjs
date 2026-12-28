import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const prefix='Which bourbons under 100 proof have vanilla on the palate?',question=prefix.replace('?',' and pair with Filet?'),jump='#pairingQuestionJump',back='#pairingQuestionReturn';
test('all three explicit recorded criteria form an exact reviewed candidate and preserve private prior scope',async()=>{
 const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(question));try{await until(()=>!u.$(jump).hidden);const origin=u.win.location.href,button=u.$(jump);
 assert.match(button.textContent,/1 reviewed Bourbon pairing.*Filet.*under 100 proof.*Palate.*vanilla.*separate.*not necessarily the same/i);assert.doesNotMatch(button.textContent,/regular price|budget/i);assert.equal(button.dataset.budget,prefix);
 u.click(jump);assert.equal(u.$('#resultCount').textContent,'1 profile');assert.equal(u.$('#dishSelect').value,'filet');assert.equal(u.$('#searchInput').value,prefix);assert.match(u.$('#catalogDeck').textContent,/Michter's US\*1 Small Batch Bourbon/i);assert.match(u.$('.card-search-context').textContent,/Palate.*vanilla/i);
 assert.match(u.$('.card-strength').textContent,/91\.4 proof/i);assert.equal(u.$('#drinkPriceLookupScope').hidden,true);u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'burger');
 }finally{u.close();}
});
test('exact two-dish and trailing strength-first variant preserve the primary source stage and private second identity',async()=>{
 const prefix='Which bourbons have vanilla in the aroma under 100 proof?',q=prefix.replace('?',' and pair with Filet and Pear & Pecan Salad?'),u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/1 shared reviewed Bourbon pairing.*Filet.*Pear.*Aroma.*vanilla/is);u.click(jump);assert.equal(u.$('#resultCount').textContent,'1 profile');assert.equal(u.$('#tablePairingSelect').value,'pear');assert.match(u.$('#tablePairingResults').textContent,/Buffalo Trace Bourbon/);assert.match(u.$('#tablePairingResults .card-search-context').textContent,/Aroma.*vanilla/i);assert.match(u.$('#tableReferenceScopeNote').textContent,/under 100 proof.*Aroma.*separate/i);assert.equal(u.$('#searchInput').value,prefix);assert.equal(new URL(u.win.location.href).searchParams.has('second'),false);
 }finally{u.close();}
});
test('whole-word partial dish choice keeps the entire compound question rather than just the numeric cutoff',async()=>{
 const q=prefix.replace('?',' and pair with oysters?'),u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await until(()=>!u.$('#menuPriceNameChoices').hidden);[...u.$('#menuPriceNameChoices').querySelectorAll('button')].find(b=>b.textContent==='Food · Raw Oysters').click();await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.budget,prefix);assert.match(u.$(jump).textContent,/0 reviewed Bourbon pairings.*Raw Oysters.*Palate.*vanilla/is);}finally{u.close();}
});
test('unsupported disjunction, negation, unknown stage or conflicting family cannot produce an exact pairing answer',async()=>{
 for(const [q,filter,blocked]of [[question,'&family=Wine',true],['Which bourbons under 100 proof have vanilla or oak on the palate and pair with Filet?','',false],['Which bourbons under 100 proof have no vanilla on the palate and pair with Filet?','',false],['Which bourbons under 100 proof have vanilla on the label and pair with Filet?','',false]]){
 const u=await mount('?menu=listed'+filter+'&q='+encodeURIComponent(q));try{if(blocked){assert.equal(u.$(jump).hidden,false);assert.equal(u.$(jump).disabled,true);}else assert.equal(u.$(jump).hidden,true);}finally{u.close();}
 }
});
