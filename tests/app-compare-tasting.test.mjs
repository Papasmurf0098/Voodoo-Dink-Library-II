import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
function compare(ui,query,id){
 ui.$('#profileCompare').open=true;
 const input=ui.$('#compareSearch');input.value=query;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
 ui.click('[data-compare-id="'+id+'"]');
}
test('comparison has one direct additional tasting jump and reciprocal exact focus return',async()=>{
 const calls=[];const ui=await mount('?drink=beefeater-london-dry-gin',{onScrollIntoView:id=>calls.push(id)});
 try{
  compare(ui,'Sipsmith London Dry Gin','sipsmith-london-dry-gin');
  const jump=ui.$('[data-action="compare-jump-tasting"]');
  assert.ok(jump);assert.match(jump.textContent,/2.*tasting|tasting.*2/i);
  assert.equal(jump.getAttribute('aria-controls'),'compareIndependentTasting');
  const output=ui.$('#compareOutput'),route=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  const heading=ui.$('#compareIndependentTastingTitle');
  const original=[...output.querySelectorAll('.compare-row')].map(e=>e.textContent);
  jump.click();assert.equal(ui.win.document.activeElement,heading);
  assert.equal(calls.at(-1),'compareIndependentTastingTitle');
  ui.click('[data-action="compare-return-tasting"]');
  assert.equal(ui.win.document.activeElement,jump);
  assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),storage);
  assert.deepEqual([...output.querySelectorAll('.compare-row')].map(e=>e.textContent),original);
  ui.click('[data-action="compare-clear"]');
  assert.equal(ui.$('[data-action="compare-jump-tasting"]'),null);
  jump.click();assert.notEqual(ui.win.document.activeElement,heading);
 }finally{ui.close();}
});
test('compare shows tasting jump only for an exact available reference and counts both slots separately',async()=>{
 // Aperol has a verified dated independent reference as of round464.
 // Use another genuinely unreviewed-in-this-corpus primary to retain the
 // exact one/no-reference behavior rather than asserting stale absence.
 const ui=await mount('?drink=ghost-blanco-tequila');
 try{
  compare(ui,'Campari','campari');
  const jump=ui.$('[data-action="compare-jump-tasting"]');assert.ok(jump);
  assert.match(jump.textContent,/1.*tasting|tasting.*1/i);
  assert.equal(ui.$('#compareIndependentTasting').querySelectorAll('article').length,2);
  assert.match(ui.$('#compareIndependentTasting article').textContent,/No additional independent tasting/);
  compare(ui,'Maker\'s Mark','makers-mark');
  assert.match(ui.$('[data-action="compare-jump-tasting"]').textContent,/1.*tasting|tasting.*1/i);
  assert.match(ui.$('#compareIndependentTasting').textContent,/September 18, 2024/);
  compare(ui,'1792 Small Batch','1792-small-batch');
  assert.match(ui.$('[data-action="compare-jump-tasting"]').textContent,/1.*tasting|tasting.*1/i);
  assert.match(ui.$('#compareIndependentTasting').textContent,/2026 IWSC.*46\.85%/s);
  compare(ui,'Knob Creek Bourbon','knob-creek-bourbon');
  assert.match(ui.$('[data-action="compare-jump-tasting"]').textContent,/1.*tasting|tasting.*1/i);
  assert.match(ui.$('#compareIndependentTasting').textContent,/specifically 9 Year small-batch bourbon 50%/);
  // The new Knob Creek source must not turn a different, still ambiguous
  // Cabernet-finished expression into a reviewed reference.
  compare(ui,'Bardstown Bourbon Company','bardstown-bourbon-company-cabernet-finished-bourbon');
  assert.equal(ui.$('[data-action="compare-jump-tasting"]'),null);
  assert.equal(ui.$('[data-action="compare-return-tasting"]'),null);
  assert.equal(ui.$('#compareIndependentTasting'),null);
 }finally{ui.close();}
});
