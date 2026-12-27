import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const key='label-check-needed',url='?family=Beer&strength='+key,id='stella',fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',button='[data-label-check-id="'+id+'"]';
const groupSet=ui=>JSON.parse(ui.win.localStorage.getItem(groups)||'[]');
const favoriteSet=ui=>JSON.parse(ui.win.localStorage.getItem(fav)||'[]');
test('exact filtered list can add/remove one label check directly without opening profile or altering other groups',async()=>{
 const ui=await mount(url,{storage:{[fav]:['bud-light'],[groups]:[{name:'My list',ids:['bud-light']}]}});try{
  assert.equal(ui.win.document.querySelectorAll('[data-label-check-id]').length,4);const route=ui.win.location.href;
  const b=ui.$(button);assert.equal(b.getAttribute('aria-pressed'),'false');b.focus();ui.click(button);
  assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');assert.match(ui.$(button).textContent,/Remove from Label checks/);assert.deepEqual(groupSet(ui),[{name:'My list',ids:['bud-light']},{name:'Label checks',ids:[id]}]);assert.deepEqual(new Set(favoriteSet(ui)),new Set(['bud-light',id]));assert.equal(ui.win.location.href,route);assert.equal(ui.win.document.activeElement,ui.$(button));assert.ok(!ui.$('#profileLayer').classList.contains('is-open'));
  ui.click('.card-open[data-drink-id="'+id+'"]');await until(()=>ui.$('[data-action="label-check-queue"]'));assert.equal(ui.$('[data-action="label-check-queue"]').getAttribute('aria-pressed'),'true');ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId===id&&ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&!ui.$('#profileLayer').classList.contains('is-open')&&ui.win.location.href===route);
  ui.click(button);assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');assert.ok(favoriteSet(ui).includes(id));assert.deepEqual(groupSet(ui),[{name:'My list',ids:['bud-light']}]);assert.equal(ui.win.location.href,route);
  ui.click('[data-filter="strengthScope"]');assert.equal(ui.$(button),null);
 }finally{ui.close();}
});
test('pending search or changed scope rejects stale card action and capacity preflight leaves bookmark untouched',async()=>{
 const ui=await mount(url);try{
  const stale=ui.$(button);assert.ok(stale);stale.hidden=true;stale.click();assert.equal(groupSet(ui).length,0);assert.equal(favoriteSet(ui).length,0);stale.hidden=false;const search=ui.$('#searchInput');search.value='Bud Light';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));stale.click();assert.equal(favoriteSet(ui).length,0);assert.equal(groupSet(ui).length,0);
  await until(()=>ui.$('#resultCount').textContent==='1 profile');assert.equal(ui.$(button),null);stale.click();assert.equal(groupSet(ui).length,0);
 }finally{ui.close();}
 const full=Array.from({length:24},(_,i)=>({name:'Group '+i,ids:['bud-light']})),blocked=await mount(url,{storage:{[fav]:['bud-light'],[groups]:full}});try{
  blocked.click(button);assert.deepEqual(favoriteSet(blocked),['bud-light']);assert.deepEqual(groupSet(blocked),full);assert.equal(blocked.$(button).getAttribute('aria-pressed'),'false');
 }finally{blocked.close();}
});
test('cross-tab updates reflect card membership; removing an active group row keeps the bookmark and recovers focus',async()=>{
 const ui=await mount(url);try{
  ui.win.localStorage.setItem(fav,JSON.stringify(['bud-light',id]));ui.win.localStorage.setItem(groups,JSON.stringify([{name:'Label checks',ids:['bud-light',id]}]));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:null,storageArea:ui.win.localStorage}));assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');
  ui.win.localStorage.setItem(groups,JSON.stringify([{name:'Label checks',ids:['bud-light']} ]));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');
 }finally{ui.close();}
 const saved=await mount(url+'&scope=favorites',{storage:{[fav]:['bud-light',id],[groups]:[{name:'Label checks',ids:['bud-light',id]}]}});try{
  const select=saved.$('#savedGroupSelect');const option=[...select.options].find(o=>o.textContent.includes('Label checks'));assert.ok(option);select.value=option.value;select.dispatchEvent(new saved.win.Event('change',{bubbles:true}));
  saved.click(button);assert.equal(saved.$(button),null);assert.equal(saved.$('#resultCount').textContent,'1 profile');assert.equal(saved.win.document.activeElement?.id,'resultCount');assert.ok(favoriteSet(saved).includes(id));assert.deepEqual(groupSet(saved),[{name:'Label checks',ids:['bud-light']}]);
 }finally{saved.close();}
});
