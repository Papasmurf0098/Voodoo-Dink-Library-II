import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
test('counted menu-section-only recovery preserves the selected dish, family and query',async()=>{
 const ui=await mount('?family=Wine&dish=thursday-prime-rib&menuSection=monday-wines&q=Cabernet');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const action=ui.$('[data-action="clear-menu-section-only"]');assert.match(action.textContent,/Clear menu section only \(5\)/);
  ui.click('[data-action="clear-menu-section-only"]');
  assert.equal(ui.$('#resultCount').textContent,'5 profiles');assert.equal(ui.$('#dishSelect').value,'thursday-prime-rib');assert.equal(ui.$('#searchInput').value,'Cabernet');
  const params=new URL(ui.win.location.href).searchParams;
  assert.equal(params.get('family'),'Wine');assert.equal(params.get('dish'),'thursday-prime-rib');assert.equal(params.get('q'),'Cabernet');assert.equal(params.has('menuSection'),false);
  assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
 }finally{ui.close();}
});
test('stale counted menu-section recovery cannot act after pending query removes its alternatives',async()=>{
 const ui=await mount('?family=Wine&dish=thursday-prime-rib&menuSection=monday-wines&q=Cabernet');
 try{
  const action=ui.$('[data-action="clear-menu-section-only"]');assert.match(action.textContent,/\(5\)/);
  const field=ui.$('#searchInput');field.value='Merlot';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(action.hidden,true);
  action.click();await until(()=>!ui.$('[data-action="clear-menu-section-only"]'));
  assert.equal(ui.$('#menuSectionSelect').value,'monday-wines');assert.equal(ui.$('#resultCount').textContent,'0 profiles');
 }finally{ui.close();}
});
