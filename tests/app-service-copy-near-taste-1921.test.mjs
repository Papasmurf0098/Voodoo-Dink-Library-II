import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const action='[data-action="copy-service-brief"]',fallback='#serviceBriefCopyFallback';
const before=(a,b,w)=>Boolean(a.compareDocumentPosition(b)&w.Node.DOCUMENT_POSITION_FOLLOWING);
test('full service reference copy follows the useful tasting notes but precedes long confirmation and strength detail',async()=>{
 const u=await mount('?drink=bellini&q=synthetic-private-query');try{
  const p=u.$('#profileService'),taste=u.$('[data-service-taste-notes]'),b=u.$(action),confirmation=p.querySelector('.service-confirm');
  assert.ok(taste&&b&&confirmation);assert.ok(before(taste,b,u.win),'primary flavor still comes first');
  assert.ok(before(b,confirmation,u.win),'copy is discoverable before long verification details');
  assert.equal(p.querySelectorAll(action).length,1);
  let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t}}});
  u.click(action);await until(()=>!!text);assert.match(text,/Bellini.*Expected palate:/is);assert.match(text,/confirm current/i);assert.doesNotMatch(text,/synthetic-private-query|[?&]q=/);
 }finally{u.close();}
});
test('a profile without documented tasting notes retains one early service copy and its exact manual fallback',async()=>{
 const u=await mount('?drink=bardstown-bourbon-company-cabernet-finished-bourbon');try{
  const p=u.$('#profileService'),b=u.$(action),heading=u.$('#serviceBriefTitle'),confirmation=p.querySelector('.service-confirm');
  assert.equal(u.$('[data-service-taste-notes]'),null);assert.ok(before(heading,b,u.win));assert.ok(before(b,confirmation,u.win),'unresolved identity should not bury the reference copy');
  assert.equal(p.querySelectorAll(action).length,1);
  Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked')}}});
  u.click(action);await until(()=>!u.$(fallback).hidden);
  const f=u.$('#serviceBriefCopyText');assert.ok(f.readOnly);assert.equal(u.win.document.activeElement,f);assert.doesNotMatch(f.value,/Reference palate:|Expected palate:/i);
  u.click('[data-action="close-service-brief-copy"]');assert.equal(u.win.document.activeElement,b);assert.ok(u.$(fallback).hidden);
 }finally{u.close();}
});
