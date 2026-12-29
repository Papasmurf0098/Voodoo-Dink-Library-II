import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const scope='#labelChecklistScope',show='[data-action="show-label-checklist"]',field='#labelChecklistText';
test('label candidate checklist accurately reports the exact full filtered wine source coverage, not venue confirmation',async()=>{
 const u=await mount('?family=Wine&strength=label-check-needed');try{
  assert.equal(u.$('#resultCount').textContent,'36 profiles');
  assert.match(u.$(scope).textContent,/35 of 36 wines have scoped ABV references.*1 without.*2 with differing published references.*all still need bottle checks/i);
  u.click(show);assert.match(u.$(field).value,/35 of 36 wines have scoped ABV references.*1 without.*2 with differing published references.*all still need bottle checks/i);
  assert.doesNotMatch(u.$(field).value,/35 verified venue bottles/i);
  const input=u.$('#searchInput');input.value='Eric Louis';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  await until(()=>u.$('#labelChecklistExport').hidden);assert.equal(u.$(field).value,'');
  u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));await until(()=>!u.$('#labelChecklistExport').hidden);
  assert.match(u.$(scope).textContent,/0 of 1 wine has scoped ABV references.*1 without.*all still need bottle checks/i);assert.doesNotMatch(u.$(scope).textContent,/35 of 36/);
 }finally{u.close();}
});
test('mixed private label queue counts only its available wine members and never the search query',async()=>{
 const storage={'nightcap:v2:favorites':['perrier-jouet','eric-louis-pinot-noir','stella'],'nightcap:v2:saved-groups':[{name:'Label checks',ids:['perrier-jouet','eric-louis-pinot-noir','stella']}]};
 const u=await mount('?scope=favorites&q=synthetic%20private%20query',{storage});try{
  const group=u.$('#savedGroupSelect');group.value='label checks';group.dispatchEvent(new u.win.Event('change',{bubbles:true}));await until(()=>!u.$('#labelChecklistExport').hidden);
  assert.match(u.$(scope).textContent,/All available profiles in Label checks.*1 of 2 wines has scoped ABV references.*1 without.*1 with differing published references/i);
  u.click(show);assert.match(u.$(field).value,/1 of 2 wines has scoped ABV references/);assert.doesNotMatch(u.$(field).value,/synthetic private query|[?&]q=/);assert.match(u.$(field).value,/Eric Louis Pinot Noir.*Perrier-Jouet/s);assert.equal(u.$(field).value.match(/Observed ABV \/ proof: /g).length,3);
 }finally{u.close();}
});
