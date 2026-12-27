import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',s='stella',b='bardstown-bourbon-company-cabernet-finished-bourbon',other='lagavulin-16-year';
const storage={[fav]:[s,b,other],[groups]:[{name:'Other',ids:[other]},{name:'Label checks',ids:[s,b]}]};
const jump='[data-action="review-label-candidates-queue"]',back='[data-action="return-label-candidates"]';
test('one explicit jump opens all available private label checks and Return restores the exact candidate scope',async()=>{
 const ui=await mount('?family=Beer&strength=label-check-needed&q=Stella',{storage});try{
  const origin=ui.win.location.href, before=JSON.stringify(ui.win.localStorage);
  assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/Review Label checks \(2\)/);
  assert.equal(ui.$('#resultCount').textContent,'1 profile');ui.win.scrollTo({top:502});ui.$(jump).focus();ui.click(jump);
  await until(()=>ui.win.location.search.includes('scope=favorites'));
  assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(ui.$(jump).hidden,true);assert.equal(ui.$(back).hidden,false);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  assert.doesNotMatch(ui.win.location.search,/label|stella|bardstown/i);assert.equal(JSON.stringify(ui.win.localStorage),before);
  ui.click(back);await until(()=>ui.win.location.href===origin);assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(ui.$(back).hidden,true);assert.equal(ui.$(jump).hidden,false);await until(()=>ui.win.scrollY===502&&ui.win.document.activeElement===ui.$(jump));
 }finally{ui.close();}
});
test('queue jump and return stay scoped and empty queue retains the deliberate return path',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});try{
  ui.click(jump);await until(()=>!ui.$(back).hidden);
  ui.win.localStorage.setItem(groups,JSON.stringify([{name:'Other',ids:[other]}]));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));
  assert.equal(ui.$(back).hidden,false);ui.click(back);await until(()=>ui.win.location.search.includes('label-check-needed'));
  assert.equal(ui.$(jump).hidden,true);ui.$(jump).click();assert.match(ui.win.location.search,/label-check-needed/);
 }finally{ui.close();}
 const direct=await mount('?scope=favorites',{storage});try{
  const sel=direct.$('#savedGroupSelect');sel.value='label checks';sel.dispatchEvent(new direct.win.Event('change',{bubbles:true}));assert.equal(direct.$(back).hidden,true);
 }finally{direct.close();}
});
test('leaving the detour group invalidates Return, and pending candidate search cannot jump',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});try{
  const input=ui.$('#searchInput')||ui.$('.command-search input');
  input.value='Stella';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$(jump).click();assert.doesNotMatch(ui.win.location.search,/scope=favorites/);
  await until(()=>ui.win.location.search.includes('q=Stella'));ui.click(jump);assert.equal(ui.$(back).hidden,false);
  const sel=ui.$('#savedGroupSelect');sel.value='other';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(back).hidden,true);
  sel.value='label checks';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
test('active study hides queue navigation and restoring the collection restores valid controls',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});try{
  assert.equal(ui.$(jump).hidden,false);ui.click('[data-action="study-start"]');await until(()=>!ui.$('#studyPanel').hidden);assert.equal(ui.$(jump).hidden,true);
  const close=ui.$('[data-action="study-exit"]');assert.ok(close);close.click();await until(()=>ui.$('#studyPanel').hidden);assert.equal(ui.$(jump).hidden,false);
 }finally{ui.close();}
});
test('practice in Label checks hides the checklist copy action until browsing resumes',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});try{
  ui.click(jump);const copy=ui.$('#labelChecklistExport');assert.equal(copy.hidden,false);ui.click('[data-action="study-start"]');await until(()=>!ui.$('#studyPanel').hidden);assert.equal(copy.hidden,true);assert.equal(ui.$(back).hidden,true);
  ui.click('[data-action="study-exit"]');await until(()=>ui.$('#studyPanel').hidden);assert.equal(copy.hidden,false);assert.equal(ui.$(back).hidden,false);
 }finally{ui.close();}
});
