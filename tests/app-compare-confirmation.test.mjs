import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {normalizeCatalog} from '../js/catalog.js';
import {partitionSources} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const compare='?drink=bakers-7-year-single-barrel-bourbon&compare=1792-small-batch';
const box='#compareConfirmation';
test('material comparison checks appear directly after strength, with exact primary evidence on its own side',async()=>{
 const ui=await mount(compare);try{
  await until(()=>ui.$('#compareOutput:not([hidden])'));
  const detail=ui.$(box);assert.ok(detail,'comparison offers inline confirmation');
  assert.equal(detail.open,false);assert.match(detail.querySelector('summary').textContent,/1 drink/);
  assert.equal(detail.previousElementSibling.querySelector('h4').textContent,'Strength reference');
  const sides=[...detail.querySelectorAll('article')];assert.equal(sides.length,1);
  const entry=entries.find(e=>e.id==='bakers-7-year-single-barrel-bourbon');
  assert.equal(sides[0].querySelector('h5').textContent,entry.name);
  assert.ok(sides[0].textContent.includes(entry.research.flavorCheck.summary));
  assert.deepEqual([...sides[0].querySelectorAll('a')].map(a=>a.getAttribute('href')),partitionSources(entry.research).current.map(s=>s.url));
  assert.match(detail.textContent,/not confirmation of current venue/i);
  assert.equal(ui.$('#profileSources').open,false);
  assert.ok(ui.$('#compareIndependentTasting'));
 }finally{ui.close();}
});
test('comparison evidence disclosure keeps its exact pair and focus after same-tab reload and clears on replacement',async()=>{
 let ui=await mount(compare),history,url;try{
  await until(()=>ui.win.document.activeElement===ui.$('#compareHeading'));
  const summary=ui.click(box+' > summary');await until(()=>ui.$(box).open);
  await until(()=>ui.win.history.state.voodoo.compareConfirmationOpen===true);
  assert.equal(ui.win.document.activeElement,summary);history=structuredClone(ui.win.history.state);url=ui.win.location.search;
 }finally{ui.close();}
 ui=await mount(url,{initialHistory:history});try{
  await until(()=>ui.$(box)?.open&&ui.win.document.activeElement===ui.$(box+' > summary'));
  assert.equal(ui.$('#compareOutput').dataset.compareId,'1792-small-batch');
  ui.click('[data-action="compare-clear"]');assert.equal(ui.$(box),null);
 }finally{ui.close();}
});
test('two recipe checks remain source-specific and routine comparisons have no extra disclosure',async()=>{
 let ui=await mount('?drink=the-big-lebowski&compare=snake-oil-saloon');try{
  await until(()=>ui.$('#compareOutput:not([hidden])'));const detail=ui.$(box);assert.ok(detail);assert.match(detail.querySelector('summary').textContent,/2 drinks/);
  for(const article of detail.querySelectorAll('article')){
    const entry=entries.find(e=>e.name===article.querySelector('h5').textContent);
    assert.ok(article.textContent.includes(entry.research.flavorCheck.summary));
    assert.deepEqual([...article.querySelectorAll('a')].map(a=>a.getAttribute('href')),partitionSources(entry.research).current.map(s=>s.url));
  }
  assert.equal(ui.$('#compareTraining').open,false);
 }finally{ui.close();}
 ui=await mount('?drink=1792-small-batch&compare=makers-mark');try{
  await until(()=>ui.$('#compareOutput:not([hidden])'));assert.equal(ui.$(box),null);
 }finally{ui.close();}
});
test('strength-conflict evidence on the right preserves the menu and producer figures; changing the compared drink resets disclosure',async()=>{
 const ui=await mount('?drink=spearfish-amber&compare=bud-light');try{
  await until(()=>ui.win.document.activeElement===ui.$('#compareHeading'));
  const detail=ui.$(box);assert.ok(detail);assert.equal(detail.querySelectorAll('article').length,1);
  assert.match(detail.querySelector('article h5').textContent,/Bud Light/);
  assert.match(detail.textContent,/Check the served package or keg before stating ABV/);
  const strength=[...ui.$('#compareOutput').querySelectorAll('.compare-row')].find(row=>row.querySelector('h4').textContent==='Strength reference');
  assert.match(strength.textContent,/4\.2%/);assert.match(strength.textContent,/5\.0%/);
  const route=ui.win.location.href,saved=JSON.stringify(ui.win.localStorage);
  ui.click(box+' > summary');await until(()=>detail.open);
  const input=ui.$('#compareSearch');input.value='Corona Light';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="corona-light"]');
  assert.equal(ui.$(box).open,false);
  assert.match(ui.$(box+' article h5').textContent,/Corona Light/);
  assert.equal(ui.$('#compareOutput').dataset.compareId,'corona-light');
  assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),saved);
 }finally{ui.close();}
});
test('long material verification can collapse from its end and return to its exact summary without moving the pair',async()=>{
 const calls=[];const ui=await mount('?drink=the-big-lebowski&compare=snake-oil-saloon',{onScrollIntoView:id=>calls.push(id)});try{
  await until(()=>ui.win.document.activeElement===ui.$('#compareHeading'));
  const detail=ui.$(box),summary=ui.click(box+' > summary');
  await until(()=>detail.open);
  const output=ui.$('#compareOutput'),pair=output.dataset.compareId,route=ui.win.location.href;
  const action=ui.$('[data-action="compare-confirmation-close"]');
  assert.ok(action,'long verification has a close-and-return action at its end');
  assert.equal(action.parentElement,detail);assert.equal(action.getAttribute('aria-controls'),'compareConfirmation');
  ui.click('[data-action="compare-confirmation-close"]');
  assert.equal(detail.open,false);assert.equal(ui.win.document.activeElement,summary);
  assert.equal(ui.win.history.state.voodoo.compareConfirmationOpen,false);
  assert.equal(output.dataset.compareId,pair);assert.equal(ui.win.location.href,route);
  assert.equal(ui.$('#compareTraining').open,false);assert.equal(calls.at(-1),'compareConfirmationSummary');
 }finally{ui.close();}
});
