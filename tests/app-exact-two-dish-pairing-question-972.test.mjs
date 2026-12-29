import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
const jump='#pairingQuestionJump';
test('two exact named dishes open existing table pairing with counted shared result and prior context return',async()=>{
 const ui=await mount('?family=Wine&dish=crab-benedict');try{
  const words='What pairs with Raw Oysters and Gumbo Ya Ya?';submit(ui,words);const origin=ui.win.location.href;assert.match(ui.$(jump).textContent,/1 shared reviewed pairing.*Raw Oysters.*Gumbo Ya Ya/i);assert.equal(ui.$('#dishSelect').value,'crab-benedict');ui.click(jump);
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#tablePairingSelect').value,'gumbo');assert.equal(ui.$('#tablePairing').open,true);assert.match(ui.$('#tablePairingCount').textContent,/1 reviewed profile for both dishes/);assert.match(ui.$('#tablePairingResults').textContent,/Santa Margherita Pinot Grigio/);assert.equal(ui.win.document.activeElement.id,'tablePairingResultsTitle');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');assert.equal(new URL(ui.win.location.href).searchParams.has('second'),false);
  ui.click('#pairingQuestionReturn');await until(()=>ui.win.location.href===origin);await until(()=>ui.win.document.activeElement.id==='pairingQuestionJump');assert.equal(ui.$('#dishSelect').value,'crab-benedict');assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
test('zero shared reviewed suggestions stays zero without broadening or inventing a match',async()=>{
 const ui=await mount('?family=Wine');try{submit(ui,'What pairs with Raw Oysters and Filet?');assert.match(ui.$(jump).textContent,/0 shared reviewed pairings/);ui.click(jump);assert.equal(ui.$('#tablePairing').open,true);assert.match(ui.$('#tablePairingCount').textContent,/No shared reviewed pairings/);assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');}finally{ui.close();}
});
test('partial, third, duplicate, or stale second dish cannot resolve to the table',async()=>{
 for(const q of ['What pairs with Raw Oysters and Gum','What pairs with Raw Oysters and Gumbo Ya Ya and Watermelon Salad','What pairs with Raw Oysters and Raw Oysters']){
  const ui=await mount('?q='+encodeURIComponent(q));try{assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}
 }
 const ui=await mount('?family=Wine&q='+encodeURIComponent('What pairs with Raw Oysters and Gumbo Ya Ya'));try{const b=ui.$(jump);b.dataset.second='crab';ui.click(jump);assert.equal(ui.$('#dishSelect').value,'');assert.equal(ui.$('#searchInput').value,'What pairs with Raw Oysters and Gumbo Ya Ya');}finally{ui.close();}
});
test('unreviewed first dish offers honest evidence gap and does not change selection',async()=>{
 const ui=await mount('?family=Wine&dish=gumbo');try{submit(ui,'What pairs with Braised Green Beans and Raw Oysters?');assert.equal(ui.$(jump).hidden,false);assert.equal(ui.$(jump).disabled,true);assert.match(ui.$('.service-query-empty').textContent,/evidence gap.*not an unsuitable pairing/i);ui.$(jump).click();assert.equal(ui.$('#dishSelect').value,'gumbo');assert.equal(ui.$('#searchInput').value,'What pairs with Braised Green Beans and Raw Oysters?');}finally{ui.close();}
});
test('new exact two-dish question return restores previous open table context',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  ui.click('#tablePairingJump');const select=ui.$('#tablePairingSelect');select.value='gumbo';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(select.value,'gumbo');
  submit(ui,'What pairs with Raw Oysters and Jumbo Lump Crab Cake?');const origin=ui.win.location.href;assert.match(ui.$(jump).textContent,/3 shared reviewed pairings/);ui.click(jump);assert.equal(select.value,'crab');ui.click('#pairingQuestionReturn');await until(()=>ui.win.location.href===origin);assert.equal(ui.$('#tablePairing').open,true);assert.equal(select.value,'gumbo');
 }finally{ui.close();}
});

test('new wood-fired oyster wine rows create two exact shared reviewed matches with Raw Oysters',async()=>{const ui=await mount('?family=Wine');try{submit(ui,'What pairs with Raw Oysters and Wood-Fired Oysters?');assert.match(ui.$(jump).textContent,/2 shared reviewed Wine pairings|2 shared reviewed pairings/);ui.click(jump);assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#tablePairingSelect').value,'wood-oysters');assert.deepEqual([...ui.win.document.querySelectorAll('#tablePairingResults .table-pairing-open')].map(x=>x.dataset.drinkId).sort(),['cave-de-lugny-les-charmes','santa-margherita']);}finally{ui.close();}});
