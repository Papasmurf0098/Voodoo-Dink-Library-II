import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const q='Which bourbons under 100 proof pair with Filet and Brick Oven Roasted Chicken?',jump='#pairingQuestionJump',back='#pairingQuestionReturn',detail='#tablePairingSeparateNonalcoholic';
test('no shared reference-strength match offers actual separate menu-listed suggestions without widening the numeric cutoff',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);const origin=u.win.location.href;
 assert.match(u.$(jump).textContent,/0 shared reviewed Bourbon pairings.*under 100 proof.*separate menu-listed options available/is);assert.doesNotMatch(u.$(jump).textContent,/regular prices|budget/i);u.click(jump);
 await until(()=>!u.$(detail).hidden);assert.match(u.$(detail+' summary').textContent,/Separate Bourbon options \(5 \+ 35\)/i);assert.equal(u.win.document.activeElement,u.$(detail+' summary'));u.click(detail+' summary');
 assert.match(u.$('#tableSeparateScope').textContent,/under 100 proof.*recorded numeric product references.*not.*venue/i);assert.equal(u.$('#searchInput').value,'under 100 proof');assert.equal(u.$('#tablePairingSelect').value,'roast-chicken');assert.equal(u.$('#dishSelect').value,'filet');
 const strengths=[...u.win.document.querySelectorAll('.table-separate-strength')];assert.ok(strengths.length>=10);for(const e of strengths){const m=e.textContent.match(/(\d+(?:\.\d+)?) proof/);assert.ok(m,e.textContent);assert.ok(Number(m[1])<100);assert.match(e.textContent,/Reference ABV/i);}
 assert.equal(u.$('#drinkPriceLookupScope').hidden,true);u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('disjoint filter or zero numeric matches never promises separate options or removes an existing filter',async()=>{
 for(const path of ['?menu=listed&flavor=Smoke&q='+encodeURIComponent(q),'?menu=listed&q='+encodeURIComponent('Which bourbons under 1 proof pair with Filet and Brick Oven Roasted Chicken?')]){
 const u=await mount(path);try{await until(()=>!u.$(jump).hidden);assert.doesNotMatch(u.$(jump).textContent,/separate menu-listed options available/i);u.click(jump);await until(()=>!u.$(back).hidden);assert.equal(u.$(detail).hidden,true);if(path.includes('flavor'))assert.equal(new URL(u.win.location.href).searchParams.get('flavor'),'Smoke');}finally{u.close();}
 }
});
