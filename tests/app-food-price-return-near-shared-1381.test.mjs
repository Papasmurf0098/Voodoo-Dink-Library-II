import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const route='?family=Wine&dish=burger&q='+encodeURIComponent('Compare dinner prices for Gumbo Ya Ya and Raw Oysters'),back='#pairingQuestionReturn',home='#pairingQuestionReturnHome',nav='#tablePairingResultsNavigation';
test('meal price return is the same single control immediately after the shared drink heading, and remains accessible when the table closes',async()=>{
 const u=await mount(route);try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const origin=u.win.location.href;u.click('#foodPricePairingJump');await until(()=>!u.$(back).hidden);
 const button=u.$(back);assert.equal(button.parentElement.id,'tablePairingResultsNavigation');assert.equal(button.previousElementSibling.id,'tablePairingResultsTitle');assert.equal(u.win.document.querySelectorAll(back).length,1);
 u.$('#tablePairing').open=false;u.$('#tablePairing').dispatchEvent(new u.win.Event('toggle'));await until(()=>u.$(back).previousElementSibling?.id==='pairingQuestionReturnHome');assert.equal(u.$(back),button);assert.equal(button.hidden,false);
 u.$('#tablePairing').open=true;u.$('#tablePairing').dispatchEvent(new u.win.Event('toggle'));await until(()=>u.$(back).parentElement.id==='tablePairingResultsNavigation');assert.equal(button,u.$(back));u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement?.id==='foodPricePairingJump');assert.equal(button.previousElementSibling.id,'pairingQuestionReturnHome');assert.equal(button.hidden,true);
 }finally{u.close();}
});
test('ordinary pairing-question uses the nearby shared return without gaining misleading meal-price wording',async()=>{
 const u=await mount('?family=Wine&q='+encodeURIComponent('What pairs with Gumbo Ya Ya and Raw Oysters?'));try{await until(()=>!u.$('#pairingQuestionJump').hidden);u.click('#pairingQuestionJump');await until(()=>!u.$(back).hidden);assert.equal(u.$(back).previousElementSibling.id,'tablePairingResultsTitle');assert.match(u.$(back).textContent,/Restore previous pairing search/i);assert.doesNotMatch(u.$(back).textContent,/dish price comparison/);}finally{u.close();}
});
