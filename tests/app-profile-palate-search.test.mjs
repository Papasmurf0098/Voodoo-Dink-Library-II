import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';

const disclosure='#profilePalateSearch';
const option=note=>'[data-action="browse-palate-note"][data-note="'+note+'"]';
const back='[data-action="return-pairing-profile"]';

test('two taps from a documented palate note search its family and return to the exact reading position',async()=>{
 const ui=await mount('?drink=lagavulin-16-year&q=Lagavulin&family=Whiskey&category=Scotch&dish=ribeye');
 try{
  const origin=ui.win.location.href;
  const details=ui.$(disclosure);assert.ok(details);assert.equal(details.open,false);
  assert.match(details.textContent,/all Whiskey.*primary palate/is);
  assert.match(details.textContent,/counts include this profile/i);
  assert.match(ui.$(option('salinity')).textContent,/salinity.*2 profiles/is);
  assert.equal(ui.$(option('seaweed')),null,'no useful alternative');
  assert.equal(ui.$(option('smoked barley')),null,'no useful alternative');
  ui.click(disclosure+' > summary');
  await until(()=>details.open);
  ui.$('.profile-scroll').scrollTop=486;
  ui.click(option('salinity'));
  assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
  const route=new URL(ui.win.location.href).searchParams;
  assert.equal(route.get('family'),'Whiskey');assert.equal(route.get('tasting'),'1');
  assert.equal(route.get('tastingStage'),'Palate');assert.equal(route.get('q'),'salinity');
  assert.equal(route.has('category'),false);assert.equal(route.has('dish'),false);
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.deepEqual([...ui.win.document.querySelectorAll('[data-card-id]')].map(n=>n.dataset.cardId).sort(),['lagavulin-16-year','laphroaig-10-year']);
  assert.equal(ui.win.document.activeElement.id,'resultCount');
  assert.match(ui.$(back).textContent,/Return to Lagavulin/);
  ui.click('.card-open[data-drink-id="laphroaig-10-year"]');
  ui.click('.profile-back');
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(ui.$(back).hidden,false);
  ui.click(back);
  await until(()=>ui.$('#profileTitle').textContent==='Lagavulin 16 Year');
  await until(()=>ui.win.document.activeElement.dataset.note==='salinity');
  assert.equal(ui.$(disclosure).open,true);assert.equal(ui.$('.profile-scroll').scrollTop,486);
  assert.equal(ui.win.location.href,origin);
 }finally{ui.close();}
});

test('conditional, recipe and unresolved origin notes do not offer ordinary palate exploration',async()=>{
 for(const id of ['amador-double-barrel-bourbon','bourbon-peach-tea','bardstown-bourbon-company-cabernet-finished-bourbon']){
  const ui=await mount('?drink='+id);
  try{assert.ok(ui.$('#profileTitle'));assert.equal(ui.$(disclosure),null);}
  finally{ui.close();}
 }
});

test('palate exploration cannot activate a stale or forged note, and return is hidden after query changes',async()=>{
 const ui=await mount('?drink=lagavulin-16-year');
 try{
  ui.click(disclosure+' > summary');
  const node=ui.$(option('salinity'));assert.ok(node);
  const origin=ui.win.location.href;
  node.dataset.note='seaweed';node.click();assert.equal(ui.win.location.href,origin);
  node.dataset.note='ice wine';node.click();assert.equal(ui.win.location.href,origin);
  node.dataset.note='salinity';node.click();
  assert.equal(ui.$(back).hidden,false);
  const input=ui.$('#searchInput');input.value='orange';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='orange');
  assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
