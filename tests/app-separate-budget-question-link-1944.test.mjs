import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const panel='#tablePairingSeparateNonalcoholic',link='#tableSeparateQuestionLink';
const dishes='Brick Oven Roasted Chicken and Frenchmen Fried Oysters';
const ids=u=>[...u.win.document.querySelectorAll('#tableSeparateOptions section[data-separate-dish]')].map(s=>[s.dataset.separateDish,[...s.querySelectorAll('li[data-separate-drink]')].map(r=>r.dataset.separateDrink)]);
async function open(u){await until(()=>!u.$('#pairingQuestionJump').hidden&&!u.$('#pairingQuestionJump').disabled);u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');}
for(const [typed,canon]of [['less than $8.00','under $8'],['up to $7.00','at most $7'],['between $6.00 and $7.00','between $6 and $7'],['$7.00','$7']])test('public budget link round-trips exact amount grammar: '+canon,async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which beers '+typed+' pair with '+dishes+'?'));let v;try{await open(u);const groups=ids(u),before=u.win.location.href;assert.ok(!u.$(link).hidden);let result;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{result=t;}}});u.click(link);await until(()=>result);const url=new URL(result);assert.equal(url.searchParams.get('q'),'Which beers '+canon+' pair with '+dishes+'?');assert.equal(url.searchParams.get('family'),'Beer');assert.equal(url.searchParams.get('menu'),'listed');assert.equal(u.win.location.href,before);v=await mount(url.search);await open(v);assert.deepEqual(ids(v),groups);assert.equal(v.$('#searchInput').value,canon);
 }finally{u.close();v?.close();}
});
for(const [q,section,family] of [
 ['Which brunch cocktails under $30 pair with Wood-Fired Steak & Eggs and Chicken and Waffles?','brunch','Cocktail'],
 ['Which drinks $7 pair with Frenchmen Fried Oysters and Roasted Peach Salad?','','All']
])test('public budget link preserves explicit section or broad regular rate scope: '+(section||'all drinks'),async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));let v;try{await open(u);assert.ok(!u.$(link).hidden);const groups=ids(u);let result;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{result=t;}}});u.click(link);await until(()=>result);const url=new URL(result);assert.equal(url.searchParams.get('q'),q);assert.equal(url.searchParams.get('menuSection')||'',section);assert.equal(url.searchParams.get('family')||'All',family);v=await mount(url.search);await open(v);assert.deepEqual(ids(v),groups);
 }finally{u.close();v?.close();}
});
