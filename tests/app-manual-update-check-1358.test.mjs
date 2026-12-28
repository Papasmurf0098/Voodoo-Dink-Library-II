import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const button='#libraryUpdateCheck',status='#libraryUpdateCheckStatus';
test('manual update check requests one network check, announces installed update and never reloads or forces activation',async()=>{
 let reg,sw,worker,calls=0,resolve;
 const u=await mount('?family=Wine&q=Chardonnay',{serviceWorker(win){reg=new win.EventTarget();sw=new win.EventTarget();worker=new win.EventTarget();sw.controller={};sw.register=async()=>reg;reg.update=()=>{calls++;return new Promise(r=>resolve=r);};return sw;}});
 try{
 await until(()=>u.$(button)&&!u.$(button).hidden);const route=u.win.location.href,deck=u.$('#catalogDeck'),results=u.$('#resultCount').textContent;
 u.click(button);u.click(button);assert.equal(calls,1);assert.match(u.$(status).textContent,/checking/i);
 reg.installing=worker;worker.state='installing';reg.dispatchEvent(new u.win.Event('updatefound'));resolve(reg);await until(()=>/preparing/i.test(u.$(status).textContent));u.click(button);assert.equal(calls,1,'an installing worker should not trigger a second check');
 worker.state='installed';reg.waiting=worker;worker.dispatchEvent(new u.win.Event('statechange'));
 assert.match(u.$(status).textContent,/ready.*close.*reopen/i);assert.equal(u.$('#updateStatus').hidden,false);assert.equal(u.win.location.href,route);assert.equal(u.$('#catalogDeck'),deck);assert.equal(u.$('#resultCount').textContent,results);
 u.click(button);assert.equal(calls,1);assert.match(u.$(status).textContent,/ready/i);
 }finally{u.close();}
});
test('no waiting worker is not a guarantee of freshest publication, and a rejected check keeps local results available',async()=>{
 let reg,calls=0;const u=await mount('?family=Beer',{serviceWorker(win){reg=new win.EventTarget();const sw=new win.EventTarget();sw.controller={};sw.register=async()=>reg;reg.update=async()=>{calls++;if(calls===2)throw Error('offline');return reg;};return sw;}});
 try{await until(()=>u.$(button)&&!u.$(button).hidden);u.click(button);await until(()=>/no newer update is waiting/i.test(u.$(status).textContent));assert.match(u.$(status).textContent,/not.*confirm.*latest/i);assert.equal(u.$('#updateStatus').hidden,true);
 u.click(button);await until(()=>/could not check/i.test(u.$(status).textContent));assert.equal(u.$('#resultCount').textContent,'13 profiles');assert.equal(u.$(button).getAttribute('aria-disabled'),'false');
 }finally{u.close();}
});
test('unsupported worker registration leaves manual check hidden',async()=>{const u=await mount();try{assert.equal(u.$(button).hidden,true);assert.equal(u.$(status).hidden,true);}finally{u.close();}});

 test('manual update status wraps in the existing footer and the action has a full touch height',async()=>{const {readFileSync}=await import('node:fs');const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');assert.match(css,/#libraryUpdateCheck[^{}]*\{[^}]*min-height:\s*44px/);assert.match(css,/#libraryUpdateCheckStatus[^{}]*\{[^}]*overflow-wrap:\s*anywhere/);});
test('a controlling-worker change during the network check remains explicit after the check settles',async()=>{
 let sw,reg,resolve;const u=await mount('?family=Wine',{serviceWorker(win){sw=new win.EventTarget();reg=new win.EventTarget();sw.controller={};sw.register=async()=>reg;reg.update=()=>new Promise(r=>resolve=r);return sw;}});
 try{await until(()=>!u.$(button).hidden);u.click(button);sw.controller={};sw.dispatchEvent(new u.win.Event('controllerchange'));assert.match(u.$(status).textContent,/controller changed.*reopen/i);resolve(reg);await until(()=>u.$(button).getAttribute('aria-disabled')==='false');assert.match(u.$(status).textContent,/controller changed.*reopen/i);assert.equal(u.$('#resultCount').textContent,'36 profiles');}finally{u.close();}
});
