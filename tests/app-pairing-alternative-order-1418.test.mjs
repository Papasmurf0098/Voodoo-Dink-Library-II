import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const q='Which bourbons have vanilla and pepper on the palate and pair with Filet and Pear & Pecan Salad?',group='#pairingWordAlternatives',jump='#pairingQuestionJump';
test('positive single-group choices precede the long zero-joint answer, without hiding the full question or separate option path',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);assert.equal(u.$(group).nextElementSibling,u.$(jump));assert.match(u.$('#pairingWordAlternativeHint').textContent,/no joint reviewed pairing.*one exact word group.*not both/i);assert.equal(u.$(jump).disabled,false);u.click(jump);assert.match(u.$('#tablePairingCount').textContent,/No shared reviewed/);assert.equal(u.$('#pairingQuestionReturn').hidden,false);}finally{u.close();}
});
test('zero with no alternatives and positive full matches keep the original direct answer alone; stale actions disappear immediately on edit',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{const b=u.$(group).querySelector('button');const input=u.$('#searchInput');input.value=q.replace('vanilla and pepper','vanilla');input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(group).hidden,true);assert.equal(b.disabled,true);b.click();assert.equal(u.$('#dishSelect').value,'');await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/4 shared reviewed/);assert.equal(u.$(group).hidden,true);}finally{u.close();}
});
