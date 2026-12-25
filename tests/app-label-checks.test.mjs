import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {createSavedBackup,readSavedBackup} from '../js/storage.js';
import {normalizeCatalog} from '../js/catalog.js';
const id='bardstown-bourbon-company-cabernet-finished-bourbon',fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',button='[data-action="label-check-queue"]';
test('unresolved service profile can be saved directly into a private label-check group without changing evidence',async()=>{
 const ui=await mount('?drink='+id,{storage:{[fav]:['lagavulin-16-year'],[groups]:[{name:'My list',ids:['lagavulin-16-year']}]}});
 try{
  await until(()=>ui.$('#profileTitle'));assert.match(ui.$(button).textContent,/Save to Label checks/);
  assert.match(ui.$('#profileService').textContent,/collaborative partner, edition and proof/i);
  ui.click(button);assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');
  assert.deepEqual(new Set(JSON.parse(ui.win.localStorage.getItem(fav))),new Set(['lagavulin-16-year',id]));
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'My list',ids:['lagavulin-16-year']},{name:'Label checks',ids:[id]}]);
  assert.match(ui.$('#profileService').textContent,/collaborative partner, edition and proof/i);
  const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const backup=createSavedBackup(JSON.parse(ui.win.localStorage.getItem(fav)),new Date('2026-12-25T10:00:00Z'),JSON.parse(ui.win.localStorage.getItem(groups)));
  const restored=readSavedBackup(backup,entries);assert.ok(restored.groups.some(row=>row.name==='Label checks'&&row.ids.includes(id)));assert.ok(restored.ids.includes(id));
  assert.match(ui.$(button).textContent,/Remove from Label checks/);
  ui.click(button);assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');
  assert.ok(JSON.parse(ui.win.localStorage.getItem(fav)).includes(id),'removing check retains Saved');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'My list',ids:['lagavulin-16-year']}]);
 }finally{ui.close();}
});
test('label-check queue respects group capacity, and cross-tab changes update exact membership',async()=>{
 const full=Array.from({length:24},(_,i)=>({name:'Group '+i,ids:['lagavulin-16-year']}));
 const ui=await mount('?drink='+id,{storage:{[fav]:['lagavulin-16-year'],[groups]:full}});
 try{
  ui.click(button);assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(fav)),['lagavulin-16-year']);
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),full);
  ui.win.localStorage.setItem(fav,JSON.stringify([id]));ui.win.localStorage.setItem(groups,JSON.stringify([{name:'label checks',ids:[id]}]));
  ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:null,storageArea:ui.win.localStorage}));assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');
  assert.match(ui.$('[data-action="browse-label-checks"]').textContent,/\(1\)/);
  ui.win.localStorage.setItem(groups,JSON.stringify([{name:'label checks',ids:[id,'lagavulin-16-year','new-unavailable-id']}]));
  ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));assert.match(ui.$('[data-action="browse-label-checks"]').textContent,/\(1\)/);
  ui.win.localStorage.setItem(fav,JSON.stringify([id,'lagavulin-16-year','new-unavailable-id']));
  ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:fav,storageArea:ui.win.localStorage}));assert.match(ui.$('[data-action="browse-label-checks"]').textContent,/\(2\)/);
 }finally{ui.close();}
});
test('known reference, recipe-dependent cocktail, and unresolved flight do not advertise a bottle check',async()=>{
 for(const id of ['makers-mark','verdita','membership-flight']){
  const ui=await mount('?drink='+id);try{await until(()=>ui.$('#profileTitle'));assert.equal(ui.$(button),null,id);}finally{ui.close();}
 }
});

test('failed favorite write leaves group storage intact, retains session check, and retries both keys',async()=>{
 const ui=await mount('?drink='+id,{storage:{[fav]:['lagavulin-16-year'],[groups]:[{name:'My list',ids:['lagavulin-16-year']}]}});
 const proto=ui.win.Storage.prototype,original=proto.setItem;let blocked=true;
 try{
  proto.setItem=function(key,value){if(blocked&&key===fav)throw Error('quota');return original.call(this,key,value);};
  ui.click(button);
  assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(fav)),['lagavulin-16-year']);
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'My list',ids:['lagavulin-16-year']}]);
  assert.equal(ui.$('#storageStatus').hidden,false);
  blocked=false;ui.click('[data-action="retry-saved"]');
  assert.ok(JSON.parse(ui.win.localStorage.getItem(fav)).includes(id));
  assert.ok(JSON.parse(ui.win.localStorage.getItem(groups)).some(row=>row.name==='Label checks'&&row.ids.includes(id)));
  assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');
 }finally{proto.setItem=original;ui.close();}
});
test('failed group write does not erase other groups; later retry preserves exact label check',async()=>{
 const ui=await mount('?drink='+id,{storage:{[fav]:['lagavulin-16-year'],[groups]:[{name:'My list',ids:['lagavulin-16-year']}]}});
 const proto=ui.win.Storage.prototype,original=proto.setItem;let blocked=true;
 try{
  proto.setItem=function(key,value){if(blocked&&key===groups)throw Error('quota');return original.call(this,key,value);};
  ui.click(button);assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');
  assert.ok(JSON.parse(ui.win.localStorage.getItem(fav)).includes(id));
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'My list',ids:['lagavulin-16-year']}]);
  assert.equal(ui.$('#storageStatus').hidden,false);
  blocked=false;ui.click('[data-action="retry-saved"]');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'My list',ids:['lagavulin-16-year']},{name:'Label checks',ids:[id]}]);
 }finally{proto.setItem=original;ui.close();}
});

test('review label checks opens the existing private Saved group and returns to exact source profile',async()=>{
 const ui=await mount('?q=Bardstown+Cabernet');
 try{
  ui.click('[data-drink-id="'+id+'"]');await until(()=>ui.$('#profileTitle'));const source=ui.win.location.href;
  ui.click(button);const review='[data-action="browse-label-checks"]';assert.ok(ui.$(review)&&!ui.$(review).hidden);assert.match(ui.$(review).textContent,/Review Label checks \(1\)/);
  ui.click(review);
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.match(ui.win.location.search,/scope=favorites/);assert.doesNotMatch(ui.win.location.search,/label|Bardstown/i);
  assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.ok(ui.$('[data-drink-id="'+id+'"]'));
  const back='[data-action="return-pairing-profile"]';assert.match(ui.$(back).textContent,/Return to Bardstown/);ui.click(back);
  await until(()=>ui.$('#profileTitle')?.textContent.includes('Bardstown'));
  await until(()=>ui.win.document.activeElement?.dataset.action==='browse-label-checks');
  assert.equal(ui.win.location.href,source);
  assert.equal(ui.$('#searchInput').value,'Bardstown Cabernet');
 }finally{ui.close();}
});

test('review return survives the label-check group being cleared in another tab',async()=>{
 const ui=await mount('?q=Bardstown+Cabernet');
 try{
  ui.click('[data-drink-id="'+id+'"]');await until(()=>ui.$('#profileTitle'));const source=ui.win.location.href;
  ui.click(button);ui.click('[data-action="browse-label-checks"]');
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  ui.win.localStorage.setItem(groups,JSON.stringify([]));
  ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));
  const back='[data-action="return-pairing-profile"]';assert.equal(ui.$(back).hidden,false);ui.click(back);
  await until(()=>ui.$('#profileTitle')?.textContent.includes('Bardstown'));
  await until(()=>ui.win.document.activeElement?.dataset.action==='label-check-queue');
  assert.equal(ui.win.location.href,source);assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');
  assert.ok(JSON.parse(ui.win.localStorage.getItem(fav)).includes(id));
 }finally{ui.close();}
});
