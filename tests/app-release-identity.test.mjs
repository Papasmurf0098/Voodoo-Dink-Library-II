import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const revision=Number(readFileSync(new URL('../js/app.js',import.meta.url),'utf8').match(/^const APP_REVISION = ([1-9][0-9]*);$/m)?.[1]);
assert.ok(Number.isSafeInteger(revision)&&revision>0);
const older=revision>1?revision-1:revision+2,newer=revision+1;
const hash='12345678abcdef0011223344';
const good={type:'voodoo:offline-status',ok:true,coreVerified:19,coreTotal:19,foodVerified:true,pdfVerified:2,pdfTotal:25};
function mock(){
 let sw,reply,requested;
 return {get sw(){return sw},get reply(){return reply},get requested(){return requested},options:{serviceWorker(win){
  win.MessageChannel=class{constructor(){this.port1={onmessage:null,close(){}};this.port2={send:data=>this.port1.onmessage?.({data})};}};
  sw=new win.EventTarget();sw.controller={postMessage:(data,ports)=>{requested=data;reply=result=>ports[0].send(result);}};
  const reg=new win.EventTarget();reg.waiting=null;reg.installing=null;sw.register=async()=>reg;return sw;
 }}};
}
test('visible page revision and public release note link do not claim offline verification',async()=>{
 const ui=await mount('');
 try{
  assert.equal(ui.$('#libraryRevision').textContent,`Page revision ${revision}`);
  assert.match(ui.$('.library-footer a[href="RELEASE_NOTES.md"]').textContent,/release notes/i);
  assert.equal(ui.$('#offlineCheckStatus').hidden,true);
  ui.click('[data-action="offline-check"]');
  assert.match(ui.$('#offlineCheckStatus').textContent,/not verified/);
  assert.equal(ui.$('#libraryRevision').textContent,`Page revision ${revision}`);
 }finally{ui.close();}
});
test('explicit cache check reports current controlling revision and exact verified counts, preserving legacy response support',async()=>{
 const m=mock(),ui=await mount('',m.options);
 try{
  ui.click('[data-action="offline-check"]');assert.equal(m.requested.type,'voodoo:offline-check');
  m.reply({...good,revision,releaseId:hash});
  const status=ui.$('#offlineCheckStatus');
  assert.match(status.textContent,new RegExp(`Offline cache revision ${revision}.*12345678`,'i'));
  assert.match(status.textContent,/19\/19 core.*food menu verified.*2\/25 original PDFs/i);
  assert.equal(ui.$('[data-action="offline-repair"]').hidden,true);
  ui.click('[data-action="offline-check"]');m.reply(good);
  assert.match(status.textContent,/cache revision not reported/i);
  assert.match(status.textContent,/19\/19 core/);
 }finally{ui.close();}
});
test('another cache revision never claims this page is offline-verified or offers repair to upgrade a cache',async()=>{
 const m=mock(),ui=await mount('',m.options);
 try{
  const status=ui.$('#offlineCheckStatus');
  ui.click('[data-action="offline-check"]');m.reply({...good,revision:older,releaseId:hash});
  assert.match(status.textContent,new RegExp(`revision ${older}.*verified.*page revision ${revision}`,'i'));
  assert.match(status.textContent,/close.*reopen/i);
  assert.doesNotMatch(status.textContent,/Library core and menu verified/);
  assert.equal(ui.$('[data-action="offline-repair"]').hidden,true);
  ui.click('[data-action="offline-check"]');m.reply({...good,revision:newer,releaseId:hash,coreVerified:18,foodVerified:false});
  assert.match(status.textContent,new RegExp(`revision ${newer}.*page revision ${revision}`,'i'));
  assert.match(status.textContent,/18\/19 core/);
  assert.equal(ui.$('[data-action="offline-repair"]').hidden,true);
 }finally{ui.close();}
});
test('invalid cache revision metadata and old controller replies are never displayed as a newer page revision',async()=>{
 const m=mock(),ui=await mount('',m.options);
 try{
  ui.click('[data-action="offline-check"]');m.reply({...good,revision:'999',releaseId:'not-a-hash'});
  const status=ui.$('#offlineCheckStatus');
  assert.match(status.textContent,/revision not reported/i);assert.doesNotMatch(status.textContent,/999/);
  ui.click('[data-action="offline-check"]');const old=m.reply;
  m.sw.controller={postMessage(){}};
  m.sw.dispatchEvent(new ui.win.Event('controllerchange'));
  old({...good,revision:newer,releaseId:hash});
  assert.match(status.textContent,/check again/i);assert.doesNotMatch(status.textContent,new RegExp(`revision ${newer}\\b`,'i'));
  assert.equal(ui.$('#libraryRevision').textContent,`Page revision ${revision}`);
 }finally{ui.close();}
});

test('unavailable library still reports loaded page while mismatched repair does not imply current verification',async()=>{
 const m=mock(),ui=await mount('',{...m.options,fetch:async()=>new Response('',{status:503})});
 try{
  assert.ok(ui.$('.fatal-state'));
  assert.equal(ui.$('#libraryRevision').textContent,`Page revision ${revision}`);
  const repair=ui.$('[data-action="offline-repair"]');
  assert.equal(repair.hidden,false);
  ui.click('[data-action="offline-repair"]');
  m.reply({...good,type:'voodoo:offline-repair-status',revision:older,releaseId:hash});
  assert.match(ui.$('#offlineCheckStatus').textContent,new RegExp(`revision ${older}.*page revision ${revision}`,'i'));
  assert.equal(repair.hidden,true);
  assert.equal(ui.win.document.activeElement,ui.$('.fatal-state .button--primary'));
 }finally{ui.close();}
});
