import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',s='stella',other='lagavulin-16-year';
const selector='[data-label-check-id]';
test('unrelated group changes do not mutate stable label card accessibility attributes, one membership change updates only its own card',async()=>{
  const ui=await mount('?family=Beer&strength=label-check-needed',{storage:{[fav]:[s,other],[groups]:[{name:'Other',ids:[other]}]}});try{
    const deck=ui.$('#catalogDeck'),before=[...deck.querySelectorAll(selector)];assert.equal(before.length,4);
    const observer=new ui.win.MutationObserver(()=>{});observer.observe(deck,{subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-label']});
    const mutate=rows=>{ui.win.localStorage.setItem(groups,JSON.stringify(rows));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));return observer.takeRecords().filter(r=>r.target.matches(selector)).map(r=>[r.target.dataset.labelCheckId,r.attributeName]);};
    const unchanged=mutate([{name:'Other',ids:[other,s]}]);assert.deepEqual(unchanged,[]);assert.ok(before.every((node,i)=>node===deck.querySelectorAll(selector)[i]));
    const changed=mutate([{name:'Other',ids:[other,s]},{name:'Label checks',ids:[s]}]);assert.deepEqual(changed.sort(),[[s,'aria-label'],[s,'aria-pressed']]);assert.equal(deck.querySelector('[data-label-check-id="stella"]').getAttribute('aria-pressed'),'true');assert.ok(before.every((node,i)=>node===deck.querySelectorAll(selector)[i]));
    assert.deepEqual(mutate([{name:'Other',ids:[other]},{name:'Label checks',ids:[s]}]),[]);observer.disconnect();
  }finally{ui.close();}
});
test('ordinary bookmark controls and count avoid unchanged attribute mutations on unrelated group synchronization',async()=>{
 const ui=await mount('?family=Beer&strength=label-check-needed',{storage:{[fav]:[other],[groups]:[{name:'Other',ids:[other]}]}});try{
   const deck=ui.$('#catalogDeck'),before=[...deck.querySelectorAll('[data-favorite-id]')];assert.equal(before.length,4);
   const observer=new ui.win.MutationObserver(()=>{});observer.observe(deck,{subtree:true,attributes:true,attributeFilter:['aria-pressed','title','class']});
   const status=ui.$('#savedChipCount'),countObserver=new ui.win.MutationObserver(()=>{});countObserver.observe(status,{subtree:true,childList:true,characterData:true});
   const dispatch=(key,value)=>{ui.win.localStorage.setItem(key,JSON.stringify(value));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));return observer.takeRecords().filter(r=>r.target.matches('[data-favorite-id]')).map(r=>[r.target.dataset.favoriteId,r.attributeName]);};
   assert.deepEqual(dispatch(groups,[{name:'Other',ids:[other,s]}]),[]);assert.equal(countObserver.takeRecords().length,0);
   assert.deepEqual(dispatch(fav,[other,s]).sort(),[[s,'aria-pressed'],[s,'class'],[s,'title']]);assert.equal(status.textContent,'2');assert.equal(countObserver.takeRecords().length,1);assert.ok(before.every((node,i)=>node===deck.querySelectorAll('[data-favorite-id]')[i]));
   assert.deepEqual(dispatch(groups,[{name:'Other',ids:[other,s]}]),[]);assert.equal(countObserver.takeRecords().length,0);observer.disconnect();countObserver.disconnect();
 }finally{ui.close();}
});
