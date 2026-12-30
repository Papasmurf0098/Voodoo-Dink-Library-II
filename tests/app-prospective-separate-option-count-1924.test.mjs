import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const beer='Which beers under $8 pair with Brick Oven Roasted Chicken and Frenchmen Fried Oysters?',wine='Which wines pair with Raw Oysters and Brick Oven Roasted Chicken?',action='#pairingQuestionJump',panel='#tablePairingSeparateNonalcoholic';
test('zero shared budget and family answers preview actual separately reviewed menu-listed counts before the user changes scope',async()=>{
 for(const [q,counts] of [[beer,'1 + 2'],[wine,'3 + 5']]){
  const u=await mount('?q='+encodeURIComponent(q));try{
   const b=u.$(action),origin=u.win.location.href;
   assert.equal(b.dataset.count,'0');
   assert.ok(b.textContent.includes('separate menu-listed options ('+counts+')'),'zero result must disclose the exact available separate evidence scope');
   assert.match(b.textContent,/Show 0 shared reviewed/i);assert.equal(u.$('#dishSelect').value,'');assert.equal(u.win.location.href,origin);
   u.click(action);await until(()=>!u.$(panel).hidden);
   assert.ok(u.$(panel+' summary').textContent.endsWith('('+counts+')'));
  }finally{u.close();}
 }
});
test('separate option cue is never promised when the budget has no reviewed matches, the scope is blocked, or only one dish was asked',async()=>{
 for(const [q,extra] of [[beer.replace('under $8','under $1'),''],[beer,'&family=Wine'],['Which beers under $8 pair with Frenchmen Fried Oysters?','']]){
  const u=await mount('?q='+encodeURIComponent(q)+extra);try{
   const b=u.$(action);assert.doesNotMatch(b.textContent,/separate menu-listed options \([0-9]/i);
   if(extra)assert.equal(b.disabled,true);
  }finally{u.close();}
 }
});
test('one empty dish remains explicitly zero, a shared result has no recovery count, and restrictive filters never broaden the preview',async()=>{
 const q='Which wines pair with Raw Oysters and Braised Green Beans?';
 const u=await mount('?q='+encodeURIComponent(q));try{const b=u.$(action);assert.equal(b.dataset.count,'0');assert.match(b.textContent,/separate menu-listed options \(3 \+ 0\)/);u.click(action);await until(()=>!u.$(panel).hidden);assert.equal(u.$(panel+' summary').textContent,'Separate Wine options (3 + 0)');}finally{u.close();}
 for(const [query,extra] of [['Which wines pair with Raw Oysters and Jumbo Lump Crab Cake?',''],[wine,'&confidence=High'],[wine,'&scope=favorites']]){
  const v=await mount('?q='+encodeURIComponent(query)+extra);try{const b=v.$(action);assert.doesNotMatch(b.textContent,/separate menu-listed options \([0-9]/i);if(!extra)assert.ok(Number(b.dataset.count)>0);}finally{v.close();}
 }
});
test('editing a named query immediately hides its prospective separate count and does not carry the former count into a no-budget-match search',async()=>{
 const u=await mount('?q='+encodeURIComponent(beer));try{assert.match(u.$(action).textContent,/separate menu-listed options \(1 \+ 2\)/);const q=u.$('#searchInput');q.value=beer.replace('under $8','under $1');q.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(action).hidden,true);await until(()=>!u.$(action).hidden);assert.doesNotMatch(u.$(action).textContent,/separate menu-listed options \([0-9]/);assert.equal(u.$(action).dataset.count,'0');}finally{u.close();}
});
