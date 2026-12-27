import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const favorite='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',s='stella',b='bardstown-bourbon-company-cabernet-finished-bourbon',other='lagavulin-16-year';
const storage={[favorite]:[s,b,other],[groups]:[{name:'Other',ids:[other]},{name:'Label checks',ids:[s,b]}]};
const show='[data-action="show-label-checklist"]',copy='[data-action="copy-label-checklist"]',hide='[data-action="hide-label-checklist"]';
function select(ui,key){const sel=ui.$('#savedGroupSelect');sel.value=key;sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
test('manual checklist is available without clipboard and returns focus to its opening control',async()=>{
 const ui=await mount('?scope=favorites&q=Stella',{storage});try{
  let writes=0;Object.defineProperty(ui.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{writes++;}}});
  assert.ok(ui.$(show));assert.ok(ui.$(show).closest('[hidden]'));select(ui,'label checks');
  const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.href;
  assert.equal(ui.$(show).getAttribute('aria-expanded'),'false');ui.click(show);
  const field=ui.$('#labelChecklistText');assert.equal(field.readOnly,true);assert.equal(ui.$('#labelChecklistFallback').hidden,false);assert.equal(ui.$(show).getAttribute('aria-expanded'),'true');assert.equal(ui.win.document.activeElement,field);assert.equal(field.selectionStart,0);assert.equal(field.selectionEnd,field.value.length);
  assert.match(field.value,/2 available profiles/);assert.match(field.value,/Stella Artois/);assert.match(field.value,/Bardstown Bourbon Company/);assert.match(field.value,/Profile reference: https:\/\/example\.com\/library\/\?drink=stella/);assert.doesNotMatch(field.value,/Lagavulin|q=Stella|scope=favorites/);assert.equal(writes,0);assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),before);
  ui.click(hide);assert.equal(ui.$('#labelChecklistFallback').hidden,true);assert.equal(ui.$(show).getAttribute('aria-expanded'),'false');assert.equal(field.value,'');assert.equal(ui.win.document.activeElement,ui.$(show));
 }finally{ui.close();}
});
test('manual text invalidates pending clipboard fallback and never revives after leaving its group',async()=>{
 const ui=await mount('?scope=favorites',{storage});try{
  let rejectCopy;Object.defineProperty(ui.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((_,reject)=>{rejectCopy=reject;})}});
  select(ui,'label checks');ui.click(copy);await until(()=>typeof rejectCopy==='function');ui.click(show);assert.equal(ui.$('#labelChecklistFallback').hidden,false);ui.click(hide);rejectCopy(Error('denied'));await new Promise(r=>setTimeout(r,35));assert.equal(ui.$('#labelChecklistFallback').hidden,true);
  ui.click(show);select(ui,'other');assert.equal(ui.$('#labelChecklistFallback').hidden,true);assert.equal(ui.$('#labelChecklistText').value,'');assert.ok(ui.$(show).closest('[hidden]'));ui.$(show).click();assert.equal(ui.$('#labelChecklistFallback').hidden,true);
 }finally{ui.close();}
});
