import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',s='stella',b='bardstown-bourbon-company-cabernet-finished-bourbon',other='lagavulin-16-year',missing='unavailable-test-reference';
const storage={[fav]:[s,b,other,missing],[groups]:[{name:'My list',ids:[other]},{name:'Label checks',ids:[s,b,missing]}]};
const action='[data-action="copy-label-checklist"]',select=ui=>ui.$('#savedGroupSelect');
function setGroup(ui,label){const opt=[...select(ui).options].find(o=>o.textContent.startsWith(label));assert.ok(opt,label);select(ui).value=opt.value;select(ui).dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
test('copy checklist uses all available saved exact members of the selected Label checks group, not current query or other groups',async()=>{
 const ui=await mount('?scope=favorites&q=Stella',{storage});try{
  let copied=[];Object.defineProperty(ui.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{copied.push(t);}}});
  assert.equal(ui.$(action).closest('[hidden]')!==null,true);setGroup(ui,'Label checks');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.match(ui.$(action).textContent,/Copy label checklist \(2\)/i);const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.href;ui.click(action);await until(()=>copied.length===1);
  const text=copied[0];assert.match(text,/Label checks.*2 available profiles/i);assert.match(text,/reference.*not.*(?:confirmation|verified)/i);assert.match(text,/Stella Artois/);assert.match(text,/menu.*5\.2%.*product.*5\.0%/is);assert.match(text,/Bardstown Bourbon Company Cabernet-finished bourbon/);assert.match(text,/collaborative partner, edition and proof/i);assert.equal((text.match(/Observed label/g)||[]).length,2);assert.equal((text.match(/Observed ABV/g)||[]).length,2);assert.doesNotMatch(text,/Lagavulin|unavailable-test-reference|My list|nightcap:/i);
  assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),before);
 }finally{ui.close();}
});
test('clipboard failure shows selected readonly fallback and discards it when group or membership changes',async()=>{
 const ui=await mount('?scope=favorites',{storage});try{
  let writes=0;Object.defineProperty(ui.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{writes++;throw Error('denied');}}});
  setGroup(ui,'Label checks');ui.click(action);await until(()=>!ui.$('#labelChecklistFallback').hidden);const t=ui.$('#labelChecklistText');assert.equal(t.readOnly,true);assert.equal(ui.win.document.activeElement,t);assert.equal(t.selectionStart,0);assert.equal(t.selectionEnd,t.value.length);assert.match(t.value,/Stella Artois/);
  ui.win.localStorage.setItem(groups,JSON.stringify([{name:'My list',ids:[other]},{name:'Label checks',ids:[b]}]));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));assert.equal(ui.$('#labelChecklistFallback').hidden,true);assert.equal(t.value,'');assert.match(ui.$(action).textContent,/\(1\)/);
  setGroup(ui,'My list');assert.equal(ui.$(action).closest('[hidden]')!==null,true);ui.$(action).click();assert.equal(writes,1);
 }finally{ui.close();}
});
test('late clipboard failure cannot revive a checklist after leaving and returning to the group',async()=>{
 const ui=await mount('?scope=favorites',{storage});try{
  let rejectCopy;Object.defineProperty(ui.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((resolve,reject)=>{rejectCopy=reject;})}});
  setGroup(ui,'Label checks');ui.click(action);await until(()=>typeof rejectCopy==='function');
  setGroup(ui,'My list');setGroup(ui,'Label checks');rejectCopy(Error('denied'));
  await new Promise(resolve=>setTimeout(resolve,30));assert.equal(ui.$('#labelChecklistFallback').hidden,true);assert.equal(ui.$('#labelChecklistText').value,'');
 }finally{ui.close();}
});
