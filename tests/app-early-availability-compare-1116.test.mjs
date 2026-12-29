import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const rows=u=>[...u.$('#compareOutput').querySelectorAll('.compare-row')].map(n=>n.querySelector('h4').textContent);
test('marked menu evidence is directly after strength, with a single exact dated source and no implied stock',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare Eagle Rare 10 Year and W.L. Weller Special Reserve'));try{
  u.click('#drinkQuestionJump');await until(()=>u.$('#compareOutput h3'));const names=rows(u);assert.deepEqual(names.slice(0,6),['Palate','Aroma','Body','Finish','Strength reference','Evidence and availability']);assert.equal(names.filter(x=>x==='Evidence and availability').length,1);
  const section=u.$('#compareMenuEvidence');assert.ok(section);const strength=u.$('#compareStrengthReference'),checks=u.$('#compareConfirmation');assert.equal(strength.nextElementSibling,checks||section);if(checks)assert.equal(checks.nextElementSibling,section);assert.match(section.textContent,/Eagle Rare 10 Year.*limited availability.*2026-12-27/is);assert.match(section.textContent,/W.L. Weller Special Reserve.*while supplies last.*2026-12-27/is);assert.match(section.textContent,/actual venue availability not confirmed/i);
  const links=section.querySelectorAll('a');assert.equal(links.length,1);assert.equal(links[0].getAttribute('href'),'https://voodoobayou.com/menu/');assert.match(links[0].getAttribute('aria-label'),/menu availability.*2026-12-27/i);
 }finally{u.close();}
});
test('unmarked comparison ordering stays unchanged; mixed marked and unmarked evidence never transfers qualifier',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare Monkey Shoulder and The Glenlivet 12 Year'));try{u.click('#drinkQuestionJump');await until(()=>u.$('#compareOutput h3'));assert.equal(rows(u).at(-1),'Evidence and availability');assert.match(u.$('#compareAvailabilitySource').getAttribute('aria-label'),/menu listing recheck.*2026-12-29/i);assert.match(u.$('#compareMenuEvidence').textContent,/Menu listing rechecked 2026-12-29/);}finally{u.close();}
 const v=await mount('?q='+encodeURIComponent('Compare Eagle Rare 10 Year and Monkey Shoulder'));try{v.click('#drinkQuestionJump');await until(()=>v.$('#compareOutput h3'));const row=v.$('#compareMenuEvidence');assert.match(row.textContent,/Monkey Shoulder: .*Menu listed; actual venue availability not confirmed/is);assert.doesNotMatch(row.querySelectorAll('.compare-columns p')[1].textContent,/limited|while supplies last/i);}finally{v.close();}
});
test('source link itself reloads with exact comparison focus, not unrelated or changed pair',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare Eagle Rare 10 Year and W.L. Weller Special Reserve'));const backRoute=u.win.location.search;let route,initialHistory,initialBackEntry;
 try{u.click('#drinkQuestionJump');await until(()=>u.$('#compareAvailabilitySource'));u.$('#compareAvailabilitySource').focus();route=u.win.location.search;initialHistory=structuredClone(u.win.history.state);u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));initialBackEntry={route:backRoute,state:structuredClone(u.win.history.state)};}finally{u.close();}
 const v=await mount(route,{initialHistory,initialBackEntry});try{await until(()=>v.win.document.activeElement.id==='compareAvailabilitySource');assert.match(v.$('#compareMenuEvidence').textContent,/W.L. Weller Special Reserve/);}finally{v.close();}
});
