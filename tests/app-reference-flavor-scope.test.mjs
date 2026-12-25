import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
function setFlavor(ui,v){const e=ui.$('#flavorSelect');e.value=v;e.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
test('additional review searches explicitly scope combined flavor filters to the primary profile without changing exact results',async()=>{
 const ui=await mount('?q=chicory+ginger+nuts&tasting=1&tastingStage=Additional+references&flavor=Roast');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  const notice=ui.$('#sensoryScopeNotice');assert.equal(notice.hidden,false);
  assert.match(notice.textContent,/Flavor filter.*primary profile.*additional review/i);
  assert.equal(ui.$('#flavorSelect').getAttribute('aria-describedby'),'sensoryScopeNotice');
  const card=ui.$('.card-flavor-match strong');assert.match(card.textContent,/primary profile/i);
  assert.match(ui.$('.card-tasting-match').textContent,/January 19, 2024.*chicory/is);
  assert.equal(ui.win.document.querySelectorAll('#sensoryScopeNotice').length,1);
  setFlavor(ui,'');assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(notice.hidden,true);
  assert.equal(ui.$('#flavorSelect').getAttribute('aria-describedby'),null);
 }finally{ui.close();}
});
test('combined dry-impression and additional-review scope retains both caveats once, not a measured sugar or review-specific filter claim',async()=>{
 const ui=await mount('?q=limestone&family=Whiskey&tasting=1&tastingStage=Additional+references&flavor=Dry+impressions');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  const notice=ui.$('#sensoryScopeNotice');assert.match(notice.textContent,/primary profile.*additional review/i);assert.match(notice.textContent,/not sugar content or measured sweetness/i);
  assert.match(ui.$('.card-flavor-match strong').textContent,/Dry impressions.*primary profile/i);
  assert.match(ui.$('.card-tasting-match').textContent,/June 25, 2026.*limestone/is);
  setFlavor(ui,'Roast');assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.equal(notice.hidden,false);assert.match(notice.textContent,/primary profile.*additional review/i);assert.doesNotMatch(notice.textContent,/measured sweetness/i);
 }finally{ui.close();}
});
