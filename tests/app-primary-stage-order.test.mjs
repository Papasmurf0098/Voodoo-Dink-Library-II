import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const ids=ui=>[...ui.$('#profileTasting').querySelectorAll('[data-primary-tasting-stage]')].map(node=>node.dataset.primaryTastingStage);
test('ordinary full profile leads with recorded palate without deleting original aroma, body or finish',async()=>{
 const ui=await mount('?drink=the-macallan-12-year');
 try{
  const section=ui.$('#profileTasting');assert.deepEqual(ids(ui),['Palate','Aroma','Body','Finish']);
  assert.match(section.textContent,/Recorded context only.*specific tasting not established/is);
  assert.match(section.textContent,/Oak, dried fruit and spice/);
  assert.equal(section.querySelector('.tasting-stage-order'),null);
 }finally{ui.close();}
});
test('explicit primary finish lookup leads with the matching finish after the evidence scope and retains profile return',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Finish&q=finish');
 try{
  const card=ui.$('.card-open');assert.ok(card);card.focus();card.click();await until(()=>ui.win.document.activeElement?.id==='profileTasting');
  const section=ui.$('#profileTasting');assert.equal(ids(ui)[0],'Finish');
  assert.match(section.querySelector('.tasting-stage-order').textContent,/Finish first.*all recorded stages/i);
  assert.ok(ids(ui).includes('Palate'));assert.ok(ids(ui).includes('Aroma'));
  ui.click('.profile-back');await until(()=>ui.win.document.activeElement===card);
  assert.equal(ui.$('#searchInput').value,'finish');assert.equal(ui.$('#tastingStageSelect').value,'Finish');
 }finally{ui.close();}
});
test('explicit primary aroma leads with aroma; additional corpus leaves primary palate first',async()=>{
 const aroma=await mount('?family=Spirit&tasting=1&tastingStage=Aroma&q=juniper');
 try{aroma.click('.card-open');await until(()=>aroma.win.document.activeElement?.id==='profileTasting');assert.equal(ids(aroma)[0],'Aroma');}finally{aroma.close();}
 const extra=await mount('?tasting=1&tastingStage=Additional+finish&q=chicory');
 try{extra.click('.card-open');await until(()=>extra.win.document.activeElement?.id==='profileIndependentTasting');assert.equal(ids(extra)[0],'Palate');assert.equal(extra.$('#profileTasting .tasting-stage-order'),null);}finally{extra.close();}
});
test('explicit body view keeps recorded wine scope before the reordered stage and all other fields',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Body&q=velvety');
 try{
  const card=ui.$('[data-drink-id="cave-de-lugny-les-charmes"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileTasting');
  assert.deepEqual(ids(ui),['Body','Finish','Palate','Aroma']);
  assert.match(ui.$('#profileTasting').textContent,/velvety/i);
  assert.equal(ui.$('#profileTasting .tasting-stage-order').nextElementSibling.className,'tasting-prose');
 }finally{ui.close();}
});
