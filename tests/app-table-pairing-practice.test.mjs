import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
const primary='voodoo-brunch-burger',secondary='hanger-steak',route='?dish='+primary;
const eligible=['mise-en-place','spearfish-amber','san-pellegrino'];
const action='[data-action="study-start-table-pairing"]';
const control=ui=>ui.$(action);
const single=ui=>ui.$('[data-action="study-start-pairing"]');
const show=async(ui,id=secondary)=>{if(!ui.$('#tablePairing').open)ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const s=ui.$('#tablePairingSelect');s.value=id;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const entryByQuestion=ui=>data.entries.find(e=>e.name===ui.$('#studyQuestion')?.textContent);
const reason=(e,id)=>e.pairings.restaurant.find(p=>p.dishId===id).reason;
const checkRound=ui=>{const e=entryByQuestion(ui);assert.ok(eligible.includes(e.id),e?.id);assert.match(ui.$('#studyPanel').textContent,/Voodoo Brunch Burger/);assert.match(ui.$('#studyPanel').textContent,/Hanger Steak/);return e;};
test('contextual Study both dishes starts a bounded source-eligible round without changing primary study',async()=>{
 const ui=await mount(route);
 try{
  assert.match(single(ui).textContent,/Study pairings \(4\)/);
  assert.ok(control(ui).hidden);
  const url=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  await show(ui);assert.match(ui.$('#tablePairingCount').textContent,/3 reviewed profiles/);
  assert.equal(control(ui).hidden,false);assert.equal(control(ui).disabled,false);assert.match(control(ui).textContent,/Study both dishes \(3\)/);
  assert.match(single(ui).textContent,/Study pairings \(4\)/);
  assert.equal(ui.win.location.href,url);assert.equal(JSON.stringify(ui.win.localStorage),storage);
  ui.click(action);assert.match(ui.$('#studyTitle').textContent,/Two-dish pairing practice/);assert.match(ui.$('#studyProgress').textContent,/1 of 3/);
  const e=checkRound(ui);assert.equal(ui.$('#studyAnswer'),null);assert.doesNotMatch(ui.$('#studyPanel').textContent,new RegExp(reason(e,primary).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  ui.click('[data-action="study-reveal"]');const answer=ui.$('#studyAnswer');assert.ok(answer.textContent.includes(reason(e,primary)));assert.ok(answer.textContent.includes(reason(e,secondary)));assert.match(answer.textContent,/editorial.*not tested/is);
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');assert.equal(entryByQuestion(ui).id,e.id);assert.ok(ui.$('#studyAnswer').textContent.includes(reason(e,secondary)));
  ui.click('[data-action="study-exit"]');assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$('#tablePairingSelect').value,secondary);assert.match(control(ui).textContent,/Resume both dishes/);assert.equal(ui.win.document.activeElement,control(ui));
  assert.equal(ui.win.location.href,url);
 }finally{ui.close();}
});
test('one source-backed practice round for each mode stays separate and exact table selection restores after reload',async()=>{
 let ui=await mount(route),url,snapshot,session,e;
 try{
  ui.click('[data-action="study-start-pairing"]');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');assert.match(single(ui).textContent,/Resume pairings/);
  await show(ui);ui.click(action);e=checkRound(ui);ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');
  session=ui.win.sessionStorage.getItem('voodoo:study-session:v1');const rounds=JSON.parse(session).rounds;assert.ok(rounds.pairing);assert.ok(rounds['table-pairing']?.sourceFingerprint);assert.doesNotMatch(session,/For a guest|actual bottle|reviewed reasons/);assert.ok(!session.includes(reason(e,primary))&&!session.includes(reason(e,secondary)));
  url=ui.win.location.search;snapshot=structuredClone(ui.win.history.state);
  await show(ui,'bayou-breakfast-slam');assert.doesNotMatch(control(ui).textContent,/Resume/);
  await show(ui,secondary);assert.match(control(ui).textContent,/Resume both dishes/);assert.match(single(ui).textContent,/Resume pairings/);
 }finally{ui.close();}
 ui=await mount(url,{initialHistory:snapshot,sessionStorage:{'voodoo:study-session:v1':session}});try{assert.equal(ui.$('#tablePairingSelect').value,secondary);assert.match(control(ui).textContent,/Resume both dishes/);ui.click(action);assert.equal(checkRound(ui).id,e.id);assert.ok(ui.$('#studyAnswer').textContent.includes(reason(e,secondary)));}finally{ui.close();}
 const copy=structuredClone(data);const changed=copy.entries.find(x=>x.id===e.id).pairings.restaurant.find(p=>p.dishId===secondary);changed.reason+=' Synthetic correction of second source.';
 ui=await mount(url,{initialHistory:snapshot,sessionStorage:{'voodoo:study-session:v1':session},fetch:async path=>new Response(path.endsWith('data/drinks.json')?JSON.stringify(copy):readFileSync(new URL(path,root),'utf8'))});
 try{assert.match(control(ui).textContent,/Study both dishes/);assert.match(single(ui).textContent,/Resume pairings/);assert.match(ui.$('#studyRecoveryNotice').textContent,/source changed/i);assert.doesNotMatch(control(ui).textContent,/Resume/);}finally{ui.close();}
});
test('source-ineligible shared profiles remain browsable but do not inflate practice count',async()=>{
 const copy=structuredClone(data);copy.entries.find(e=>e.id==='spearfish-amber').research.confidence='Low';
 const ui=await mount(route,{fetch:async path=>new Response(path.endsWith('data/drinks.json')?JSON.stringify(copy):readFileSync(new URL(path,root),'utf8'))});
 try{await show(ui);assert.match(ui.$('#tablePairingCount').textContent,/3 reviewed profiles/);assert.match(control(ui).textContent,/Study both dishes \(2\)/);
  assert.equal(ui.$('.table-pairing-open[data-drink-id="spearfish-amber"]').getAttribute('data-drink-id'),'spearfish-amber');
  ui.click(action);assert.match(ui.$('#studyProgress').textContent,/1 of 2/);assert.notEqual(entryByQuestion(ui).id,'spearfish-amber');
 }finally{ui.close();}
});
test('swapping exact dishes does not resume the reverse-order round; stale search cannot start a vanished shared round',async()=>{
 const ui=await mount(route);
 try{await show(ui);ui.click(action);ui.click('[data-action="study-reveal"]');const id=entryByQuestion(ui).id;ui.click('[data-action="study-exit"]');assert.match(control(ui).textContent,/Resume both dishes/);
  ui.click('[data-action="table-pairing-swap"]');await until(()=>ui.$('#tablePairingSelect').value===primary);assert.match(control(ui).textContent,/Study both dishes \(3\)/);
  ui.click('[data-action="table-pairing-swap"]');await until(()=>ui.$('#tablePairingSelect').value===secondary);assert.match(control(ui).textContent,/Resume both dishes/);
  const field=ui.$('#searchInput');field.value='NoSuchDrink';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(control(ui).disabled,true);
  control(ui).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$('#studyPanel').hidden,true);
  await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(control(ui).hidden,true);
  field.value='';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>!control(ui).hidden&&!control(ui).disabled);assert.match(control(ui).textContent,/Resume both dishes/);ui.click(action);assert.equal(entryByQuestion(ui).id,id);assert.ok(ui.$('#studyAnswer'));
 }finally{ui.close();}
});
test('new table checkpoints without valid source fingerprint never resume but existing single-dish checkpoint remains',async()=>{
 let ui=await mount(route),hist,url,raw;
 try{ui.click('[data-action="study-start-pairing"]');ui.click('[data-action="study-exit"]');await show(ui);ui.click(action);ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');
  hist=structuredClone(ui.win.history.state);url=ui.win.location.search;raw=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1'));
 }finally{ui.close();}
 for(const invalid of [undefined,{bogus:'hash'},'wrong']){
  const copy=structuredClone(raw);copy.rounds['table-pairing'].sourceFingerprint=invalid;
  ui=await mount(url,{initialHistory:hist,sessionStorage:{'voodoo:study-session:v1':JSON.stringify(copy)}});
  try{assert.match(control(ui).textContent,/Study both dishes \(3\)/);assert.match(single(ui).textContent,/Resume pairings/);assert.match(ui.$('#studyRecoveryNotice').textContent,/source changed/i);assert.equal(ui.$('#studyAnswer'),null);}finally{ui.close();}
 }
});
test('two-dish practice preserves named lunch combo ordinary-preparation and portion caveat',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special&family=Water');
 try{await show(ui,'red-beans-rice');assert.match(control(ui).textContent,/Study both dishes \(1\)/);
  ui.click(action);assert.match(ui.$('#studyPanel').textContent,/ordinary dish.*regular preparation.*special.*confirm current service and portion/is);
  ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/Two-piece Fried Chicken|Red Beans & Rice/);assert.ok(ui.$('#studyAnswer').textContent.includes(reason(data.entries.find(e=>e.id==='san-pellegrino'),'red-beans-rice')));
 }finally{ui.close();}
});
test('contextual practice and two-dish source links have wrapping full-sized targets',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 assert.match(css,/\.table-pairing\s*\[data-action="study-start-table-pairing"\]\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.study-table-pair\s+\.source-links a\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);
});
test('blocked tab storage still allows in-page table pause and exact resume with honest recovery status',async()=>{
 const ui=await mount(route,{configureSessionStorage(win){Object.defineProperty(win,'sessionStorage',{get(){throw new Error('test denied');}});}});
 try{
  await show(ui);ui.click(action);ui.click('[data-action="study-reveal"]');const id=entryByQuestion(ui).id;
  assert.match(ui.$('#studyPanel').textContent,/Reload recovery unavailable/);
  ui.click('[data-action="study-exit"]');assert.match(control(ui).textContent,/Resume both dishes/);
  ui.click(action);assert.equal(entryByQuestion(ui).id,id);assert.ok(ui.$('#studyAnswer'));assert.match(ui.$('#studyPanel').textContent,/Reload recovery unavailable/);
 }finally{ui.close();}
});
test('late optional food cannot offer table practice until both exact dish identities arrive',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve;});
 const initialHistory={voodoo:{tablePairing:{primary,second:secondary,open:true,visible:6}}};
 const ui=await mount(route,{initialHistory,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(control(ui).hidden,true);assert.equal(control(ui).disabled,true);finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
  await until(()=>!control(ui).hidden&&!control(ui).disabled);assert.equal(ui.$('#tablePairingSelect').value,secondary);assert.match(control(ui).textContent,/Study both dishes \(3\)/);
 }finally{ui.close();}
});
test('ending the table round clears only its same-tab checkpoint and never ends ordinary pairing practice',async()=>{
 const ui=await mount(route);
 try{ui.click('[data-action="study-start-pairing"]');ui.click('[data-action="study-exit"]');await show(ui);ui.click(action);ui.click('[data-action="study-reveal"]');const before=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds;assert.ok(before.pairing&&before['table-pairing']);
  ui.click('[data-action="study-end"]');const after=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds;
  assert.deepEqual(after.pairing,before.pairing);assert.equal(after['table-pairing'],undefined);assert.match(control(ui).textContent,/Study both dishes/);assert.match(single(ui).textContent,/Resume pairings/);
 }finally{ui.close();}
});
