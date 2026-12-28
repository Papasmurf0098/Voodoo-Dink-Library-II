import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const question='Which bourbons under 1 proof pair with Filet?',action='#dishStrengthLimitClear',restore='#strengthTastingRecoveryReturn',pairingBack='#pairingQuestionReturn';
test('zero single-dish numeric match offers counted reference strengths only and restores both the cutoff and original question',async()=>{
 const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(question));try{await until(()=>!u.$('#pairingQuestionJump').hidden);const origin=u.win.location.href;u.click('#pairingQuestionJump');await until(()=>!u.$(pairingBack).hidden);assert.equal(u.$('#resultCount').textContent,'0 profiles');const prior=u.win.location.href;
 assert.match(u.$(action).textContent,/6.*same dish.*recorded proof|same dish.*recorded proof.*6/i);
 u.click(action);assert.equal(u.$('#searchInput').value,'0–200 proof');assert.equal(u.$('#dishSelect').value,'filet');assert.equal(u.$('#resultCount').textContent,'6 profiles');assert.equal(new URL(u.win.location.href).searchParams.get('category'),'Bourbon');assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');
 assert.ok([...u.win.document.querySelectorAll('.catalog-card .card-strength')].every(el=>/proof.*Reference ABV/i.test(el.textContent)));assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/same dish.*recorded numeric.*original limit/i);assert.equal(u.win.document.activeElement,u.$(restore));
 u.click(restore);await until(()=>u.win.location.href===prior);await until(()=>u.win.document.activeElement?.id==='dishStrengthLimitClear');assert.equal(u.$('#searchInput').value,'under 1 proof');assert.equal(u.$(pairingBack).hidden,false);
 u.click(pairingBack);await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'burger');assert.equal(u.$('#searchInput').value,question);
 }finally{u.close();}
});
test('single-dish limit recovery does not promise a broader match with an incompatible filter or a private secondary dish',async()=>{
 for(const route of ['?family=Beer&menu=listed&dish=filet&q=under+1+proof','?family=Whiskey&menu=listed&q='+encodeURIComponent('Which bourbons under 1 proof pair with Filet and Pear & Pecan Salad?')]){
 const u=await mount(route);try{if(route.includes('q=Which')){await until(()=>!u.$('#pairingQuestionJump').hidden);u.click('#pairingQuestionJump');await until(()=>u.$('#tablePairingSelect').value==='pear');}assert.equal(u.$(action),null);}finally{u.close();}
 }
});
test('same-tab limit recovery return validates original numeric unit and clears on scope edit',async()=>{
 let prior,priorState,target,historyState;const u=await mount('?family=Whiskey&category=Bourbon&menu=listed&dish=filet&q=under+1+proof');
 try{await until(()=>!u.$('#dishSelect').disabled);prior=u.win.location.href;priorState=structuredClone(u.win.history.state);u.click(action);target=u.win.location.search;historyState=structuredClone(u.win.history.state);}finally{u.close();}
 const v=await mount(target,{initialBackEntry:{route:prior,state:priorState},initialHistory:historyState});try{assert.equal(v.$(restore).hidden,false);const good=structuredClone(v.win.history.state),forged=structuredClone(good);forged.voodoo.strengthTastingRecoveryReturn.originalQuery='under 1% ABV';v.win.history.replaceState(forged,'',v.win.location.href);v.$(restore).click();assert.equal(v.win.location.search,target);v.win.history.replaceState(good,'',v.win.location.href);v.$('#dishSelect').value='pear';v.$('#dishSelect').dispatchEvent(new v.win.Event('change',{bubbles:true}));assert.equal(v.$(restore).hidden,true);assert.equal(v.win.history.state.voodoo.strengthTastingRecoveryReturn,null);}finally{v.close();}
});
