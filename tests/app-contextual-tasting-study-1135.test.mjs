import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const prepare='[data-action="compare-study-prepare"]',route=q=>'?q='+encodeURIComponent(q);
for(const [q,heading,label] of [
 ['Compare finish of Monkey Shoulder and The Glenlivet 12 Year','compareTastingStart','finish'],
 ['Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year','compareIndependentTastingTitle','independent finish'],
 ['Compare tasting notes for Monkey Shoulder and The Glenlivet 12 Year','compareTastingStart','palate'],
 ['Compare independent tasting notes of Monkey Shoulder and The Glenlivet 12 Year','compareIndependentTastingTitle','independent tasting notes']
])test('single exact stage study action follows its own source heading: '+label,async()=>{
 const u=await mount(route(q));try{u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id===heading);const b=u.$(prepare),h=u.$('#'+heading),adjacent=heading==='compareIndependentTastingTitle'?'previousElementSibling':'nextElementSibling';assert.ok(b);assert.match(b.textContent,new RegExp('Prepare '+label+' study'));assert.equal(u.win.document.querySelectorAll(prepare).length,1);assert.equal(h[adjacent].id,'compareStudyPrepareSlot');const origin=u.win.location.href;u.click(prepare);assert.equal(u.$('#studyAnswer'),null);await until(()=>!u.$('[data-action="return-pairing-profile"]').hidden);u.click('[data-action="return-pairing-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(prepare));assert.equal(u.$('#'+heading)[adjacent].id,'compareStudyPrepareSlot');}finally{u.close();}
});
test('reversed exact shared pair uses stage heading while a changed identity returns the generic action to the overview',async()=>{
 const u=await mount(route('Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year')+'&drink=the-glenlivet-12-year&compare=monkey-shoulder');try{await until(()=>u.$(prepare));assert.equal(u.$('#compareIndependentTastingTitle').previousElementSibling.id,'compareStudyPrepareSlot');const search=u.$('#compareSearch');search.value='Eagle Rare';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));await until(()=>u.$('[data-compare-id="eagle-rare-10-year"]'));u.click('[data-compare-id="eagle-rare-10-year"]');assert.equal(u.$('#compareOutput').children[1].id,'compareStudyPrepareSlot');assert.match(u.$(prepare).textContent,/Prepare palate study/);}finally{u.close();}
});
