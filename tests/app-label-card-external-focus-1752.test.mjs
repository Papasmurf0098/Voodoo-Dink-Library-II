import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const key='nightcap:v2:favorites';
const scope='?scope=favorites&family=Beer&strength=label-check-needed';
const initial=['stella','bud-light','corona-light'];
const button=(u,id)=>u.$(`[data-label-check-id="${id}"]`);
function external(u,ids){u.win.localStorage.setItem(key,JSON.stringify(ids));u.win.dispatchEvent(new u.win.StorageEvent('storage',{key,storageArea:u.win.localStorage}));}
test('external Saved edit restores the focused exact label-check action when its card remains',async()=>{
 const u=await mount(scope,{storage:{[key]:initial}});
 try{const prior=button(u,'stella');assert.ok(prior);assert.ok(button(u,'bud-light'));prior.focus();const route=u.win.location.href;external(u,['stella','corona-light']);assert.equal(prior.isConnected,false);assert.equal(u.win.document.activeElement,button(u,'stella'));assert.equal(u.win.location.href,route);assert.equal(u.$('#resultCount').textContent,'2 profiles');}finally{u.close();}
});
test('external removal of a focused label-check card moves focus to results, not a different save action',async()=>{
 const u=await mount(scope,{storage:{[key]:initial}});
 try{const prior=button(u,'stella');assert.ok(prior);prior.focus();external(u,['bud-light','corona-light']);assert.equal(prior.isConnected,false);assert.equal(button(u,'stella'),null);assert.equal(u.win.document.activeElement,u.$('#resultCount'));assert.equal(u.$('#resultCount').textContent,'2 profiles');}finally{u.close();}
});
