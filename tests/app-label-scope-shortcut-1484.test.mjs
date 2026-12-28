import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const shortcut='#labelScopeShortcut',copy='[data-action="copy-label-checklist"]';
test('a one-tap identity check shortcut narrows and restores the exact roster without opening refine or saving entries',async()=>{
 const u=await mount('?strength=label-check-needed&sort=label-check-priority');try{
  assert.equal(u.$('#resultCount').textContent,'133 profiles');assert.match(u.$(shortcut).textContent,/Identity checks only \(10\)/);assert.equal(u.$(shortcut).hidden,false);
  const original=u.win.location.search;
  u.click(shortcut);assert.equal(u.$('#resultCount').textContent,'10 profiles');assert.equal(u.$('#strengthScopeSelect').value,'label-identity-needed');assert.match(u.$(shortcut).textContent,/All label checks \(133\)/);assert.equal(u.win.document.activeElement,u.$(shortcut));assert.match(u.$(copy).textContent,/\(10\)/);
  u.click(shortcut);assert.equal(u.$('#resultCount').textContent,'133 profiles');assert.equal(u.win.location.search,original);assert.match(u.$(copy).textContent,/\(133\)/);assert.equal(JSON.parse(u.win.localStorage.getItem('nightcap:v2:favorites')||'[]').length,0);
 }finally{u.close();}
});
test('shortcut uses prospective counts under active family and query, never widens them, and hides while a new query settles',async()=>{
 const u=await mount('?family=Wine&strength=label-check-needed');try{
  assert.equal(u.$('#resultCount').textContent,'36 profiles');assert.match(u.$(shortcut).textContent,/\(3\)/);u.click(shortcut);assert.equal(u.$('#resultCount').textContent,'3 profiles');assert.match(u.$(shortcut).textContent,/\(36\)/);
  const input=u.$('#searchInput');input.value='Chalk Hill';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(shortcut).disabled,true);await until(()=>u.$('#resultCount').textContent==='1 profile');
  assert.match(u.$(shortcut).textContent,/All label checks \(1\)/);u.click(shortcut);assert.equal(u.$('#resultCount').textContent,'1 profile');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');assert.equal(new URL(u.win.location.href).searchParams.get('q'),'Chalk Hill');
 }finally{u.close();}
 const v=await mount('?family=Beer&strength=label-check-needed');try{assert.equal(v.$(shortcut).hidden,true);assert.equal(v.$(shortcut).disabled,true);}finally{v.close();}
});
