import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const id='jeffersons-reserve-very-old-very-small-batch-style-bottling',key='label-check-needed';
test('numeric conditional references explain the label check in the active scope only, even when result IDs stay identical',async()=>{
 const ui=await mount('?q=Jefferson%27s+Reserve+Very+Old+%2F+Very+Small+Batch+style+bottling&family=Whiskey');try{
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');const initialIds=()=>[...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId);const initial=initialIds();const card=()=>ui.$('[data-card-id="'+id+'"]');assert.ok(card());assert.equal(card().querySelector('.card-label-check-note'),null);assert.match(card().querySelector('.card-strength').textContent,/Reference ABV/);
  ui.click('[data-action="toggle-filters"]');const s=ui.$('#strengthScopeSelect');s.value=key;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.deepEqual(initialIds(),initial);const note=card().querySelector('.card-label-check-note');assert.ok(note);assert.match(note.textContent,/check exact expression or release/i);assert.ok(card().querySelector('.card-open').getAttribute('aria-describedby').split(' ').includes(note.id));
  ui.click('[data-filter="strengthScope"]');assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(card().querySelector('.card-label-check-note'),null);
 }finally{ui.close();}
});
test('existing ABV disagreement and unknown label badges do not gain a duplicate cue',async()=>{
 for(const [url,profile] of [['?family=Beer&strength='+key,'stella'],['?family=Whiskey&q=The+Macallan+12+Year&strength='+key,'the-macallan-12-year']]){
  const ui=await mount(url);try{const card=ui.$('[data-card-id="'+profile+'"]');assert.ok(card);assert.equal(card.querySelector('.card-label-check-note'),null);}finally{ui.close();}
 }
});
