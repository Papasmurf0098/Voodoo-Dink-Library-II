import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const prepare='[data-action="compare-study-prepare"]',back='[data-action="return-pairing-profile"]',q=x=>'?q='+encodeURIComponent(x);
for(const [query,label,action,studyLabel] of [
 ['Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year','independent finish','study-start',/Study named independent pair · finish/],
 ['Compare original glass and garnish for The Big Lebowski and Turbo Lover Espresso Martini','original glass and garnish','study-start-build-field',/Study named builds · glass \/ garnish/],
 ['Which has higher ABV Eagle Rare 10 Year or W.L. Weller Antique 107?','reference ABV','study-start-strength-source',/Study named ABV/],
 ['Which has higher proof Bernheim Original Wheat Whiskey or Mellow Corn?','reference proof','study-start-strength-source',/Study named proof/]
])test('explicit comparison can prepare the same eligible source without switching corpus: '+label,async()=>{
 const u=await mount(q(query));try{u.click('#drinkQuestionJump');await until(()=>u.$('#compareOutput h3'));const b=u.$(prepare),origin=u.win.location.href,second=u.$('#compareOutput').dataset.compareId;assert.ok(b,label);assert.match(b.textContent,new RegExp('Prepare '+label+' study','i'));b.click();const start=u.$('[data-action="'+action+'"]');await until(()=>!start.hidden);assert.equal(u.win.document.activeElement,start);assert.match(start.textContent,studyLabel);assert.match(u.$('#drinkQuestionJump').textContent,/Answers hidden/);assert.equal(u.$('#studyAnswer'),null);
  if(label.includes('reference')){start.click();u.click('[data-action="study-reveal"]');const number=u.$('#studyAnswer strong').textContent;assert.match(number,label.includes('ABV')?/% ABV$/:/proof$/);u.click('[data-action="study-exit"]');}
  await until(()=>!u.$(back).hidden);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(prepare));assert.equal(u.$('#compareOutput').dataset.compareId,second);
 }finally{u.close();}
});
test('missing independent or original source and alternate/wrong-unit numerics do not offer another recall',async()=>{
 for(const query of ['Compare independent finish of Monkey Shoulder and The Big Lebowski','Compare original glass and garnish for The Big Lebowski and Monkey Shoulder','Which has higher ABV Monkey Shoulder or The Glenlivet 12 Year?','Which has higher proof Aperol or Licor 43 Original?']){
  const u=await mount(q(query));try{u.click('#drinkQuestionJump');await until(()=>u.$('#compareOutput h3'));assert.equal(u.$(prepare),null,query);}finally{u.close();}
 }
});
