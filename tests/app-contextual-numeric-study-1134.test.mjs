import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const prepare='[data-action="compare-study-prepare"]',route=q=>'?q='+encodeURIComponent(q);
for(const [q,heading,mode] of [
 ['Which has higher proof Bernheim Original Wheat Whiskey or Mellow Corn?','compareStrengthHeading','reference proof'],
 ['Which has higher ABV Eagle Rare 10 Year or W.L. Weller Antique 107?','compareStrengthHeading','reference ABV'],
 ['Which is cheaper Bellini or Aperol Spritz?','compareMenuPriceHeading','shared price']
])test('one exact study action stays at its direct source heading and retains return: '+mode,async()=>{
 const u=await mount(route(q));try{u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id===heading);
 const b=u.$(prepare),h=u.$('#'+heading),adjacent=heading==='compareMenuPriceHeading'?'previousElementSibling':'nextElementSibling';assert.ok(b);assert.match(b.textContent,new RegExp(mode));assert.equal(u.win.document.querySelectorAll(prepare).length,1);assert.equal(h[adjacent].id,'compareStudyPrepareSlot');assert.equal(b.parentElement,h[adjacent]);const origin=u.win.location.href;u.click(prepare);assert.equal(u.$('#studyAnswer'),null);const back=u.$('[data-action="return-pairing-profile"]');await until(()=>!back.hidden);u.click('[data-action="return-pairing-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(prepare));assert.equal(u.$('#'+heading)[adjacent].id,'compareStudyPrepareSlot');
 }finally{u.close();}
});
test('generic comparison stays at overview; unsupported explicit source never offers another study action',async()=>{
 const u=await mount(route('Compare Eagle Rare 10 Year and Monkey Shoulder'));try{u.click('#drinkQuestionJump');await until(()=>u.$(prepare));assert.equal(u.$('#compareOutput').children[1].id,'compareStudyPrepareSlot');assert.match(u.$(prepare).textContent,/palate study/);}finally{u.close();}
 const v=await mount(route('Which has higher ABV Monkey Shoulder or The Glenlivet 12 Year?'));try{v.click('#drinkQuestionJump');await until(()=>v.$('#compareStrengthHeading'));assert.equal(v.$(prepare),null);}finally{v.close();}
});
