import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const panel='#tablePairingSeparateNonalcoholic',full='#tableSeparateCopy',brief='#tableSeparateBriefCopy',host='#tableSeparateCopyHost';
async function open(q){const u=await mount('?menu=listed&q='+encodeURIComponent(q));await until(()=>!u.$('#pairingQuestionJump').hidden);u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');return u;}
test('two copy modes use short explicit labels, keep full first and preserve exact accessible scope',async()=>{
 const u=await open('Which wines pair with Raw Oysters and Brick Oven Roasted Chicken?');try{
  const a=u.$(full),b=u.$(brief);assert.equal(a.textContent,'Copy full list (3 + 5)');assert.equal(b.textContent,'Copy brief list (3 + 5)');assert.ok(a.getAttribute('aria-label').startsWith(a.textContent));assert.match(a.getAttribute('aria-label'),/full evidence/);assert.equal(a.getAttribute('aria-describedby'),'tableSeparateScope');assert.equal(b.getAttribute('aria-describedby'),'tableSeparateScope');assert.ok(a.compareDocumentPosition(b)&4);assert.ok(u.$(host).classList.contains('has-brief'));
  const css=readFileSync(new URL('styles.css',root),'utf8');assert.match(css,/#tableSeparateCopyHost\.has-brief\s*\{[^}]*display:\s*grid[^}]*gap:\s*6px/);
 }finally{u.close();}
});
test('single-group-only and single-choice copy never lose visible dish identity or acquire extra mode layout',async()=>{
 const u=await open('Which wines pair with Buttermilk Biscuits and Cajun Ribeye?');try{assert.match(u.$(full).textContent,/Buttermilk Biscuits only \(1\)/);assert.ok(u.$(brief).hidden);assert.ok(!u.$(host).classList.contains('has-brief'));assert.equal(u.$(full).getAttribute('aria-label'),null);}finally{u.close();}
});
