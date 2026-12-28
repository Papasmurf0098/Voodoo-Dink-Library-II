import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const card=(ui,id)=>ui.$('[data-card-id="'+id+'"]');
const badge=(el)=>el?.querySelector('[data-selection-strength-evidence]');
test('an explicit numeric lens adds compact source scope and clears it on an identical ordinary result',async()=>{
 const ui=await mount('?q=W.L.+Weller+Antique+107');try{
  const id='wl-weller-antique-107',before=card(ui,id).querySelector('.card-strength').textContent;assert.equal(badge(card(ui,id)),null);
  ui.click('[data-action="toggle-filters"]');const sel=ui.$('#strengthScopeSelect');sel.value='reference';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(badge(card(ui,id))?.dataset.selectionStrengthEvidence,'matched');assert.match(badge(card(ui,id)).textContent,/Matching numeric source/);assert.match(ui.$('#strengthSortNote').textContent,/not verified venue/i);
  sel.value='';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(badge(card(ui,id)),null);assert.equal(card(ui,id).querySelector('.card-strength').textContent,before);
 }finally{ui.close();}
});
test('exact proof lookup and table pairing expose the same evidence without altering numeric label or pair scope',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Whiskey&q=93.7+proof');try{
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const sel=ui.$('#tablePairingSelect');sel.value='waffles';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  const id='1792-small-batch',row=()=>ui.$('.table-pairing-open[data-drink-id="'+id+'"]').closest('.table-pairing-card');
  assert.equal(badge(card(ui,id))?.dataset.selectionStrengthEvidence,'matched');
  assert.equal(badge(row())?.textContent,badge(card(ui,id))?.textContent);
  assert.match(row().querySelector('.table-pairing-strength').textContent,/46\.85% ABV.*93\.7 proof.*Reference ABV/);
  const input=ui.$('#searchInput');input.value='1792 Small Batch';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='1792 Small Batch');assert.equal(badge(row()),null);assert.equal(badge(card(ui,id)),null);assert.equal(sel.value,'waffles');
 }finally{ui.close();}
});
test('explicit source cues retain ABV-only and proof-only boundaries and avoid a redundant menu conflict badge',async()=>{
 for(const [route,id,expected] of [
 ['?q=100+proof','mellow-corn','Proof explicitly sourced · ABV recorded'],
 ['?q=82.4+proof','planteray-3-stars','ABV explicitly sourced · proof recorded'],
 ['?q=44%25+ABV','slaughter-house-american-whiskey','Strength sources differ · check label'],
 ['?q=107+proof','bakers-7-year-single-barrel-bourbon','Label check needed · reference source available'],
 ['?q=93+proof','few-straight-bourbon','Label check needed · reference source available · ABV explicitly sourced · proof recorded'],
 ['?q=90.2+proof','jeffersons-reserve-very-old-very-small-batch-style-bottling','Label check needed']]){
  const ui=await mount(route);try{assert.equal(badge(card(ui,id))?.textContent,expected,route);}finally{ui.close();}
 }
 const ui=await mount('?q=4.2%25+ABV');try{assert.equal(badge(card(ui,'bud-light')),null);assert.match(card(ui,'bud-light').textContent,/Menu differs/);assert.match(badge(card(ui,'abita-purple-haze'))?.textContent,/Matching numeric source|ABV explicitly sourced/);}
 finally{ui.close();}
});
test('explicit reference dish examples include evidence while ordinary dish examples remain uncluttered',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Whiskey&strength=reference');try{
  await until(()=>!ui.$('#dishExamples').hidden);ui.click('#dishExamples summary');
  const cards=[...ui.win.document.querySelectorAll('#dishExamplesResults .dish-example')];assert.ok(cards.length);
  for(const row of cards){assert.ok(row.querySelector('.dish-example-strength'));assert.ok(badge(row));}
  ui.click('[data-action="toggle-filters"]');const sel=ui.$('#strengthScopeSelect');sel.value='';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#dishExamples').open,true);assert.equal(ui.$('#dishExamplesResults .dish-example-strength'),null);
 }finally{ui.close();}
});
