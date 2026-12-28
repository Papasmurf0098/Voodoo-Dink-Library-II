import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn',q='Which bourbons under 100 proof pair with Filet?';
test('exact numeric reference plus named dish preserves selected filters; count, product proofs and return are not price claims',async()=>{
 const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);const origin=u.win.location.href;
 const b=u.$(jump);assert.match(b.textContent,/5 reviewed Bourbon pairings.*Filet.*under 100 proof.*recorded numeric.*not verified venue strength.*replace Voodoo Smash Burger/is);assert.doesNotMatch(b.textContent,/regular price|confirm unit\/current price/i);assert.equal(b.dataset.budget,'under 100 proof');
 u.click(jump);assert.equal(u.$('#resultCount').textContent,'5 profiles');assert.equal(u.$('#dishSelect').value,'filet');assert.equal(u.$('#searchInput').value,'under 100 proof');const params=new URL(u.win.location.href).searchParams;assert.equal(params.get('family'),'Whiskey');assert.equal(params.get('category'),'Bourbon');assert.equal(params.get('menu'),'listed');
 assert.ok([...u.win.document.querySelectorAll('.catalog-card .card-strength')].every(e=>/proof/.test(e.textContent)));assert.equal(u.$('#drinkPriceLookupScope').hidden,true);assert.match(u.$('#strengthSortNote').textContent,/recorded numeric product references only.*not measured venue pours/i);
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'burger');assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('trailing numeric bound and exact two-dish names keep reviewed shared counts and private second dish',async()=>{
 const question='Which bourbons pair with Filet and Pear & Pecan Salad under 100 proof?',u=await mount('?menu=listed&q='+encodeURIComponent(question));
 try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/5 shared reviewed Bourbon pairings.*Filet.*Pear.*under 100 proof/is);u.click(jump);await until(()=>!u.$(back).hidden);assert.equal(u.$('#dishSelect').value,'filet');assert.equal(u.$('#tablePairingSelect').value,'pear');assert.equal(u.$('#searchInput').value,'under 100 proof');assert.equal(new URL(u.win.location.href).searchParams.has('second'),false);assert.match(u.$('#tablePairingCount').textContent,/5 reviewed profiles for both dishes/i);assert.match(u.$('#tableReferenceScopeNote').textContent,/under 100 proof.*not measured venue pours/i);assert.equal(u.$('#drinkPriceLookupScope').hidden,true);
 }finally{u.close();}
});
test('invalid or contradictory numeric reference questions never silently widen family or strength',async()=>{
 for(const [query,scope,blocked]of [[q,'&family=Wine',true],['Which bourbons under 201 proof pair with Filet?','',false],['Which bourbons under $100 proof pair with Filet?','',false],['Which bourbons under 100 proof or gin pair with Filet?','',false]]){
 const u=await mount('?menu=listed'+scope+'&q='+encodeURIComponent(query));try{const b=u.$(jump);if(blocked){assert.equal(b.hidden,false);assert.equal(b.disabled,true);assert.match(b.textContent,/outside current/i);}else assert.equal(b.hidden,true);}finally{u.close();}}
});
test('partial dish chooser keeps exact numeric condition and never substitutes an unverified record',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which bourbons under 100 proof pair with oysters?'));try{await until(()=>!u.$('#menuPriceNameChoices').hidden);const b=[...u.$('#menuPriceNameChoices').querySelectorAll('button')].find(b=>b.textContent==='Food · Raw Oysters');assert.ok(b);b.click();await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/0 reviewed Bourbon pairings.*Raw Oysters.*under 100 proof/i);assert.match(u.$('#searchInput').value,/under 100 proof.*Raw Oysters/i);}finally{u.close();}
});
