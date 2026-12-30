import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const q='Which bourbons under 90 proof pair with Famous Cornbread and Hickory Smoked Chicken Wings?',panel='#tablePairingSeparateNonalcoholic',jump='#tableSeparateCopyGapJump',back='#tableSeparateCopyGapReturn';
async function open(u){u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');}
test('explicit source-gap jump adds a reciprocal return next to the exact affected card, not every result',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await open(u);assert.equal(u.$(back),null);const route=u.win.location.href;u.click(jump);const card=u.win.document.activeElement,returnButton=u.$(back);assert.ok(card.classList.contains('table-separate-open'));assert.ok(returnButton);assert.equal(returnButton.nextElementSibling,card);assert.equal(returnButton.getAttribute('aria-controls'),jump.slice(1));assert.equal(u.win.document.querySelectorAll(back).length,1);u.click(back);assert.equal(u.win.document.activeElement,u.$(jump));assert.equal(u.$(back),null);assert.equal(u.win.location.href,route);assert.ok(u.$(panel).open);
 }finally{u.close();}
});
test('a stale or tampered reciprocal source-gap button cannot move focus to unrelated scope and clears when search changes',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await open(u);u.click(jump);const r=u.$(back);assert.ok(r);r.dataset.scopeKey='wrong';const route=u.win.location.href;u.click(back);assert.equal(u.win.document.activeElement,r);assert.equal(u.win.location.href,route);const input=u.$('#searchInput');input.value='Campari';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(back),null);assert.ok(u.$(jump).hidden);await until(()=>new URL(u.win.location.href).searchParams.get('q')==='Campari');
 }finally{u.close();}
});
