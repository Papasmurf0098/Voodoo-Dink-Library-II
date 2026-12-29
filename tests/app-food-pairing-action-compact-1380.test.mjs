import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const action='#foodPricePairingJump',ctx='#foodPricePairingContext',question='Compare dinner prices for Gumbo Ya Ya and Raw Oysters';
test('compact meal-to-pairing control separates necessary scope explanation from its short action label',async()=>{
 const u=await mount('?family=Wine&dish=burger&q='+encodeURIComponent(question));try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
 const b=u.$(action),note=u.$(ctx);assert.equal(b.textContent,'Show 1 shared reviewed pairing');assert.equal(b.getAttribute('aria-describedby'),note.id);assert.match(note.textContent,/replace Voodoo Smash Burger.*keep drink filters.*food price is not a drink budget/i);assert.ok(b.textContent.length<40);
 assert.equal(u.$('#dishSelect').value,'burger');u.click(action);await until(()=>!u.$('#pairingQuestionReturn').hidden);assert.equal(u.$('#tablePairingSelect').value,'raw-oysters');u.click('#pairingQuestionReturn');await until(()=>u.win.document.activeElement?.id==='foodPricePairingJump');assert.equal(u.$(action).getAttribute('aria-describedby'),'foodPricePairingContext');
 }finally{u.close();}
});
test('separate options and evidence gaps remain explicitly labeled with the same filter preservation',async()=>{
 for(const [filter,expected]of [['','0 shared reviewed pairings · browse separate options'],['&flavor=Smoke','Show 0 shared reviewed pairings']]){
 const u=await mount('?family=Wine'+filter+'&q='+encodeURIComponent('Compare dinner prices for Filet and Raw Oysters'));
 try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.match(u.$(action).textContent,new RegExp(expected));assert.match(u.$(ctx).textContent,/keep drink filters.*food price is not a drink budget/i);if(filter){assert.match(u.$(ctx).textContent,/No shared match in this selection/i);assert.doesNotMatch(u.$(action).textContent,/browse separate options/);}}finally{u.close();}
 }
});

test('new Filet wine relationships produce five exact shared matches with Cajun Ribeye, not the historical zero',async()=>{const u=await mount('?family=Wine&q='+encodeURIComponent('Compare dinner prices for Filet and Cajun Ribeye'));try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.equal(u.$(action).textContent,'Show 5 shared reviewed pairings');assert.match(u.$(ctx).textContent,/keep drink filters.*food price is not a drink budget/i);u.click(action);await until(()=>!u.$('#pairingQuestionReturn').hidden);assert.equal(u.$('#dishSelect').value,'filet');assert.equal(u.$('#tablePairingSelect').value,'ribeye');}finally{u.close();}});
