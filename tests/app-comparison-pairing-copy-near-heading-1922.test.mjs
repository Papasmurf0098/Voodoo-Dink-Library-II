import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const action='[data-action="copy-comparison-pairing"]',row='#comparePairingRow';
function early(u,details){
 const p=u.$(row),b=u.$(action),back=p.querySelector('[data-action="compare-return-overview"]');
 assert.ok(b&&details);assert.equal(p.querySelectorAll(action).length,1);
 const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&u.win.Node.DOCUMENT_POSITION_FOLLOWING);
 assert.ok(before(back,b),'existing return remains first');assert.ok(before(b,details),'exact scoped copy is reachable before the lengthy reviewed reasons');
}
test('one selected dish comparison keeps the exact two-reference copy near the heading, without changing scope',async()=>{
 const q='Compare pairings for Santa Margherita Pinot Grigio and Barone Fini Pinot Grigio with Raw Oysters';
 const u=await mount('?q='+encodeURIComponent(q));try{
  await until(()=>!u.$('#drinkQuestionJump').hidden);u.click('#drinkQuestionJump');await until(()=>u.$(action));
  early(u,u.$(row+' .compare-columns'));
  let t='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async v=>{t=v;}}});u.click(action);await until(()=>!!t);assert.equal((t.match(/Reason:/g)||[]).length,2);assert.doesNotMatch(t,/Compare pairings for|[?&]q=/);
  const s=u.$('#compareDishSelect');s.value='library';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$(action),null);
 }finally{u.close();}
});
test('both-dish comparison exposes its single combined-reference copy before either exact group',async()=>{
 const u=await mount('?dish=roast-chicken');try{
  u.click('#tablePairingJump');await until(()=>u.$('#tablePairingSelect').options.length>1);
  const s=u.$('#tablePairingSelect');s.value='cornbread';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  const d=u.$('#tableDrinkSelect');d.value='angels-envy-finished-rye';d.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  u.click('#tableDrinkOpen');u.click('#profileCompare > summary');u.click('[data-action="compare-dish-scope"]');
  const f=u.$('#compareSearch');f.value='Basil Hayden Dark Rye';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.click('[data-compare-id="basil-hayden-dark-rye"]');
  assert.equal(u.$('#compareDishSelect').value,'table:roast-chicken|cornbread');early(u,u.$(row+' .compare-table-dish'));
  let t='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async v=>{t=v;}}});u.click(action);await until(()=>!!t);assert.equal((t.match(/Reason:/g)||[]).length,4);assert.match(t,/Brick Oven Roasted Chicken/);assert.match(t,/Famous Cornbread/);assert.doesNotMatch(t,/[?&]q=/);
 }finally{u.close();}
});
