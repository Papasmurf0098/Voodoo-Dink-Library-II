import test from 'node:test';import assert from 'node:assert/strict';import{mount}from'./app-fixture.mjs';
const q='Which bourbons have vanilla and pepper on the palate and pair with Filet and Pear & Pecan Salad?';
const submit=(u,value)=>{const field=u.$('#searchInput');field.value=value;u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));};
test('submitted empty combination lands on first positive exact word alternative instead of below all choices',async()=>{
 const u=await mount('?menu=listed');try{submit(u,q);const group=u.$('#pairingWordAlternatives'),choice=group.querySelector('button:not([hidden])');assert.equal(u.win.document.activeElement,choice);assert.equal(choice.dataset.words,'vanilla');assert.equal(choice.getAttribute('aria-describedby'),'pairingWordAlternativeHint');assert.equal(group.nextElementSibling,u.$('#pairingQuestionJump'));assert.equal(u.$('#dishSelect').value,'');}finally{u.close();}
});
test('positive full result still lands on ordinary direct answer and does not expose alternative buttons',async()=>{
 const u=await mount('?menu=listed');try{submit(u,q.replace('vanilla and pepper','vanilla'));assert.equal(u.win.document.activeElement,u.$('#pairingQuestionJump'));assert.equal(u.$('#pairingWordAlternatives').hidden,true);}finally{u.close();}
});
