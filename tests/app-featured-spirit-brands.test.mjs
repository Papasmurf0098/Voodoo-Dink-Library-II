import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import {normalizeCatalog,getBeverageMenuSections,getBeverageProgramContext} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const byId=new Map(entries.map(d=>[d.id,d]));
const ids=['corazon-tequila-blanco','old-forester-house-bourbon','planteray-3-stars','planteray-original-dark','planteray-stiggins-fancy-pineapple','svedka-vodka'];
const noteFor=e=>getBeverageProgramContext(e).find(n=>n.label==='Happy Hour featured spirits · brand wording only');
test('exact featured-spirit brand reference context does not confirm a particular expression, ABV or menu-section membership',()=>{
 assert.deepEqual(entries.filter(noteFor).map(x=>x.id).sort(),ids);
 for(const id of ids){
  const e=byId.get(id),note=noteFor(e);assert.ok(note,id);
  assert.equal(note.checkedAt,'2026-12-25');assert.equal(note.sourceUrl,'https://voodoobayou.com/menu/');
  assert.match(note.detail,/Old Forester.*Svedka.*Planteray Rum.*Corazon Tequila/i);
  assert.match(note.detail,/bar only.*mixers/i);
  assert.match(note.detail,/not.*exact expression.*strength/i);
  assert.match(note.detail,/confirm.*bottle/i);
  assert.deepEqual(getBeverageMenuSections(e),[]);
  assert.equal(noteFor({...e,family:e.family==='Spirit'?'Wine':'Spirit'}),undefined);
  assert.equal(noteFor({...e,menu:{status:'not-found'}}),undefined);
 }
 assert.equal(noteFor(byId.get('old-forester-1920-prohibition-style')),undefined);
 const ledger=JSON.parse(readFileSync(new URL('audits/happy-hour-featured-spirit-brands-2026-12-25.json',root),'utf8'));
 assert.deepEqual(ledger.contextualReferences.map(r=>r.id).sort(),ids);
 assert.deepEqual(ledger.recordedBrands,['Old Forester','Svedka Vodka','Planteray Rum','Corazon Tequila']);
});
test('brand-only program note renders directly in existing Service brief without an exact special browse control',async()=>{
 for(const id of ['old-forester-house-bourbon','planteray-3-stars','svedka-vodka']){
  const ui=await mount('?drink='+id);
  try{
   const wrap=ui.$('#profileMenuSections');assert.ok(wrap);
   assert.match(wrap.textContent,/Happy Hour featured spirits.*brand wording only/i);
   assert.match(wrap.textContent,/exact expression.*strength/i);
   assert.equal(wrap.querySelector('[data-action="browse-menu-section"]'),null);
   assert.equal(wrap.querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
  }finally{ui.close();}
 }
});
