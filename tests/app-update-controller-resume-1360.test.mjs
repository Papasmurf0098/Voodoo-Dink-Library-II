import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,pause} from './app-fixture.mjs';
const banner='#updateRevisionStatus';
test('an already-controlled page gets a persistent reopen cue when the controller switches, without reloading',async()=>{
 let sw,reg;const u=await mount('?family=Wine&q=Chardonnay',{serviceWorker(win){sw=new win.EventTarget();reg=new win.EventTarget();sw.controller={};sw.register=async()=>reg;return sw;}});
 try{await until(()=>u.$(banner));await pause();assert.equal(u.$(banner).hidden,true);const route=u.win.location.href,deck=u.$('#catalogDeck');
 sw.controller={};sw.dispatchEvent(new u.win.Event('controllerchange'));assert.equal(u.$(banner).hidden,false);assert.match(u.$(banner).textContent,/controller changed.*reopen.*page revision/i);
 assert.equal(u.$('#updateStatus').hidden,true);assert.equal(u.win.location.href,route);assert.equal(u.$('#catalogDeck'),deck);
 reg.waiting={state:'installed'};reg.dispatchEvent(new u.win.Event('updatefound'));assert.equal(u.$('#updateStatus').hidden,false);assert.equal(u.$(banner).hidden,true);
 reg.waiting=null;sw.controller={};sw.dispatchEvent(new u.win.Event('controllerchange'));assert.equal(u.$(banner).hidden,false);
 }finally{u.close();}
});
test('first controller installation is not a stale-page warning; return to a previously controlled page detects missed transition',async()=>{
 let sw,reg;const u=await mount('',{serviceWorker(win){sw=new win.EventTarget();reg=new win.EventTarget();sw.controller=null;sw.register=async()=>reg;return sw;}});
 try{await until(()=>u.$(banner));await pause();sw.controller={};sw.dispatchEvent(new u.win.Event('controllerchange'));assert.equal(u.$(banner).hidden,true);
 // A missed controllerchange during suspension is reconciled on pageshow.
 sw.controller={};u.win.dispatchEvent(new u.win.Event('pageshow'));assert.equal(u.$(banner).hidden,false);assert.match(u.$(banner).textContent,/reopen/i);
 }finally{u.close();}
});
test('resuming a page detects a waiting update without initiating a network request or claiming a newer active revision',async()=>{
 let sw,reg,calls=0;const u=await mount('',{serviceWorker(win){sw=new win.EventTarget();reg=new win.EventTarget();sw.controller={};sw.register=async()=>reg;reg.update=async()=>{calls++;return reg;};return sw;}});
 try{await until(()=>u.$('#libraryUpdateCheck')&&!u.$('#libraryUpdateCheck').hidden);reg.waiting={state:'installed'};u.win.dispatchEvent(new u.win.Event('pageshow'));assert.equal(u.$('#updateStatus').hidden,false);assert.equal(u.$(banner).hidden,true);assert.equal(calls,0);}
 finally{u.close();}
});
