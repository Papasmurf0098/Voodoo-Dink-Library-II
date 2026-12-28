import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const copy='[data-action="copy-label-checklist"]',show='[data-action="show-label-checklist"]';
function edit(u,value){const e=u.$('#searchInput');e.value=value;e.dispatchEvent(new u.win.Event('input',{bubbles:true}));}
test('editing candidate terms immediately clears old preview and disables copy until exact newly filtered results settle',async()=>{
 const u=await mount('?family=Beer&strength=label-check-needed');try{
  const text=u.$('#labelChecklistText');u.click(show);assert.match(text.value,/4 matching profiles/);
  let writes=0;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{writes++;}}});
  edit(u,'Stella');assert.equal(u.$('#labelChecklistFallback').hidden,true);assert.equal(text.value,'');assert.equal(u.$(copy).disabled,true);
  u.$(copy).click();assert.equal(writes,0);
  await until(()=>u.$('#resultCount').textContent==='1 profile');assert.equal(u.$(copy).disabled,false);assert.match(u.$(copy).textContent,/\(1\)/);
  u.click(show);assert.match(text.value,/Stella Artois/);assert.doesNotMatch(text.value,/Bud Light|Corona Light/);
 }finally{u.close();}
});
test('IME composition clears candidate preview even before a new committed query and invalidates late clipboard rejection',async()=>{
 const u=await mount('?family=Beer&strength=label-check-needed');try{
  let reject;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((_,r)=>{reject=r;})}});
  u.click(copy);await until(()=>typeof reject==='function');const input=u.$('#searchInput');
  input.dispatchEvent(new u.win.CompositionEvent('compositionstart',{bubbles:true}));assert.equal(u.$(copy).disabled,true);
  reject(Error('denied'));await new Promise(r=>setTimeout(r,40));assert.equal(u.$('#labelChecklistFallback').hidden,true);assert.equal(u.$('#labelChecklistText').value,'');
  input.value='Corona';input.dispatchEvent(new u.win.CompositionEvent('compositionend',{bubbles:true,data:'Corona'}));
  await until(()=>u.$('#resultCount').textContent==='1 profile');assert.match(u.$(copy).textContent,/\(1\)/);u.click(show);assert.match(u.$('#labelChecklistText').value,/Corona Light/);assert.doesNotMatch(u.$('#labelChecklistText').value,/Stella Artois/);
 }finally{u.close();}
});
test('saved-group export is independent of query composition and keeps all saved members',async()=>{
 const storage={'nightcap:v2:favorites':['stella','buffalo-trace-bourbon'],'nightcap:v2:saved-groups':[{name:'Label checks',ids:['stella','buffalo-trace-bourbon']}]};
 const u=await mount('?scope=favorites',{storage});try{
  const select=u.$('#savedGroupSelect');select.value='label checks';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));u.click(show);
  const text=u.$('#labelChecklistText');assert.match(text.value,/2 available profiles/);
  u.$('#searchInput').dispatchEvent(new u.win.CompositionEvent('compositionstart',{bubbles:true}));assert.equal(u.$(copy).disabled,false);assert.match(text.value,/2 available profiles/);assert.match(text.value,/Buffalo Trace Bourbon/);
 }finally{u.close();}
});
