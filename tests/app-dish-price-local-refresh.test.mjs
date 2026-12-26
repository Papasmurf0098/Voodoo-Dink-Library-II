import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const start='[data-action="study-start-dish-price"]',key='voodoo:study-session:v1';
const unrelated=['study-start','study-start-build','study-start-pairing','study-start-build-field','study-start-terms','study-start-products','study-start-price'];
function edit(ui,selector,value,kind='change'){const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event(kind,{bubbles:true}));}
async function open(ui){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));edit(ui,'#dishServiceSelect','Lunch');}
function observe(ui){const o=new ui.win.MutationObserver(()=>{});for(const a of unrelated){const target=ui.$('[data-action="'+a+'"]');if(target)o.observe(target,{attributes:true,childList:true,subtree:true,characterData:true});}return o;}
test('local dish search updates only dish-price selection and leaves unrelated drink practice controls and paused round intact',async()=>{
 const ui=await mount('?family=Beer&q=Stella');
 try{ui.click('[data-action="study-start-price"]');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');const saved=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds['price:family:Beer'];assert.ok(saved);
  await open(ui);assert.match(ui.$(start).textContent,/\(53\)/);const obs=observe(ui);
  edit(ui,'#dishLookupInput','Raw Oysters','input');
  const changes=obs.takeRecords();obs.disconnect();assert.equal(changes.length,0,'local dish query should not rewrite unrelated drink-study controls');
  assert.match(ui.$(start).textContent,/\(1\)/);assert.deepEqual(JSON.parse(ui.win.sessionStorage.getItem(key)).rounds['price:family:Beer'],saved);
  assert.match(ui.$('[data-action="study-start-price"]').textContent,/Resume published prices/);
  edit(ui,'#dishLookupInput','no-such-dish-801','input');assert.equal(ui.$(start).hidden,true);
  edit(ui,'#dishLookupInput','Raw Oysters','input');ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,'Raw Oysters');
 }finally{ui.close();}
});
test('local dish lookup changes during active beverage price practice leave the revealed card and beverage controls untouched',async()=>{
 const ui=await mount('?family=Beer&q=Stella');
 try{await open(ui);ui.click('[data-action="study-start-price"]');ui.click('[data-action="study-reveal"]');const answer=ui.$('#studyAnswer');assert.match(answer.textContent,/\$7 each/);const obs=observe(ui);
  edit(ui,'#dishLookupInput','Gumbo','input');const changes=obs.takeRecords();obs.disconnect();assert.equal(changes.length,0,'an unrelated local lookup must not rewrite drink-study controls');
  assert.equal(ui.$('#studyAnswer'),answer);assert.equal(ui.$(start).hidden,true);ui.click('[data-action="study-exit"]');assert.match(ui.$('[data-action="study-start-price"]').textContent,/Resume published prices/);assert.equal(ui.$(start).hidden,false);
 }finally{ui.close();}
});
test('pending global search still settles before the local dish pool is refreshed',async()=>{
 const ui=await mount('?family=Beer&q=Stella');
 try{await open(ui);edit(ui,'#dishLookupInput','Raw Oysters','input');assert.match(ui.$(start).textContent,/\(1\)/);
  edit(ui,'#searchInput','no-such-drink-801','input');assert.equal(ui.$(start).hidden,true);
  edit(ui,'#dishLookupInput','Gumbo Ya Ya','input');assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('[data-action="study-start-price"]').hidden,true);assert.match(ui.$(start).textContent,/\(1\)/);
  ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,'Gumbo Ya Ya');ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/\$11\.99 small \/ \$21\.99 large/);
 }finally{ui.close();}
});
test('price-only local refresh invalidates a changed dish source without deleting an unrelated beverage checkpoint',async()=>{
 let ui=await mount('?family=Beer&q=Stella'),saved;
 try{ui.click('[data-action="study-start-price"]');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');await open(ui);edit(ui,'#dishLookupInput','Raw Oysters','input');ui.click(start);ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');
  const checkpoint=JSON.parse(ui.win.sessionStorage.getItem(key));checkpoint.rounds['dish-price:Lunch'].sourceFingerprint='changed';saved=JSON.stringify(checkpoint);
 }finally{ui.close();}
 ui=await mount('?family=Beer&q=Stella',{sessionStorage:{[key]:saved}});try{assert.equal(ui.$('#dishLookup').open,false);await open(ui);edit(ui,'#dishLookupInput','Raw Oysters','input');
  assert.match(ui.$(start).textContent,/Study published dish prices/);assert.match(ui.$('#studyRecoveryNotice').textContent,/dish price.*source changed/i);
  const r=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds;assert.equal(r['dish-price:Lunch'],undefined);assert.ok(r['price:family:Beer']);
 }finally{ui.close();}
});
