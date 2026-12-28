import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const action='[data-action="copy-label-checklist"]',show='[data-action="show-label-checklist"]',fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups';
test('current candidate checklist can be copied directly for the exact filtered roster without saving or including unrelated data',async()=>{
 const u=await mount('?family=Beer&strength=label-check-needed&sort=label-check-priority');try{
  let copied=[];Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied.push(t)}});
  assert.equal(u.$('#resultCount').textContent,'4 profiles');assert.equal(u.$(action).closest('[hidden]'),null);
  assert.match(u.$(action).textContent,/Copy candidate checklist \(4\)/);assert.match(u.$('#labelChecklistExport .label-checklist-scope').textContent,/all matching.*not saved/i);
  const href=u.win.location.href,before=JSON.stringify(u.win.localStorage);u.click(action);await until(()=>copied.length===1);
  const t=copied[0];assert.match(t,/Current label candidates.*4 matching profiles/i);assert.match(t,/not automatically saved/i);assert.match(t,/Stella Artois/);assert.match(t,/Corona Light/);assert.match(t,/Bud Light/);assert.match(t,/Victory Golden Monkey/);assert.equal((t.match(/Observed label/g)||[]).length,4);
  assert.doesNotMatch(t,/Lagavulin|nightcap:|family=Beer|sort=label/i);assert.equal(u.win.location.href,href);assert.equal(JSON.stringify(u.win.localStorage),before);
 }finally{u.close();}
});
test('candidate checklist includes all matches beyond the page, and honors changed filters before copying without retaining old text',async()=>{
 const u=await mount('?strength=label-check-needed&sort=label-check-priority');try{
  assert.equal(u.$('#resultCount').textContent,'133 profiles');assert.ok(u.win.document.querySelectorAll('.card-open').length<133);u.click(show);
  const t=u.$('#labelChecklistText');assert.equal(t.readOnly,true);assert.equal(u.win.document.activeElement,t);assert.equal((t.value.match(/Observed label/g)||[]).length,133);assert.match(t.value,/Current label candidates.*133 matching profiles/);
  u.click('[data-filter="strengthScope"]');assert.equal(u.$('#labelChecklistFallback').hidden,true);assert.equal(t.value,'');assert.equal(u.$(action).closest('[hidden]')!==null,true);
  assert.equal(JSON.parse(u.win.localStorage.getItem(fav)||'[]').length,0);assert.equal(JSON.parse(u.win.localStorage.getItem(groups)||'[]').length,0);
 }finally{u.close();}
});
test('late candidate clipboard failure cannot resurrect an obsolete checklist after a filter change and restoration',async()=>{
 const u=await mount('?family=Beer&strength=label-check-needed');try{
  let reject;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((_,r)=>{reject=r;})}});u.click(action);await until(()=>typeof reject==='function');
  u.click('[data-filter="strengthScope"]');u.click('[data-action="toggle-filters"]');const filter=u.$('#strengthScopeSelect');filter.value='label-check-needed';filter.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  reject(Error('denied'));await new Promise(r=>setTimeout(r,30));
  assert.equal(u.$('#labelChecklistFallback').hidden,true);assert.equal(u.$('#labelChecklistText').value,'');
 }finally{u.close();}
});
test('candidate-to-private-queue detour reuses the same controls, clears old text and returns to exact current candidate filters',async()=>{
 const storage={[fav]:['stella','buffalo-trace-bourbon'],[groups]:[{name:'Label checks',ids:['stella','buffalo-trace-bourbon']}]};
 const u=await mount('?family=Beer&strength=label-check-needed&sort=label-check-priority',{storage});try{
  const origin=u.win.location.search,t=u.$('#labelChecklistText');u.click(show);assert.match(t.value,/Current label candidates.*4 matching profiles/);
  u.click('[data-action="review-label-candidates-queue"]');assert.equal(t.value,'');assert.ok(u.$('#labelChecklistExport').closest('#collectionTools'));assert.match(u.$(action).textContent,/Copy label checklist \(2\)/);
  u.click(show);assert.match(t.value,/Label checks.*2 available profiles/);assert.match(t.value,/Buffalo Trace Bourbon/);assert.doesNotMatch(t.value,/Corona Light/);
  u.click('[data-action="return-label-candidates"]');await until(()=>u.win.location.search===origin);assert.equal(t.value,'');assert.equal(u.win.location.search,origin);assert.equal(u.$('#resultCount').textContent,'4 profiles');assert.match(u.$(action).textContent,/Copy candidate checklist \(4\)/);
 }finally{u.close();}
});
