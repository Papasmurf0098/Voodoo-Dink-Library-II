import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';

const disclosure='#profilePalateSearch';
const option=note=>'[data-action="browse-palate-note"][data-palate-dish=""][data-note="'+note+'"]';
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

test('selected pairing dish offers exact counted alternatives while keeping full family choice separate',async()=>{
 const ui=await mount('?drink=makers-mark-46&dish=roast-chicken&family=Whiskey&category=Bourbon');
 try{
  const origin=ui.win.location.href;
  const scoped='[data-action="browse-palate-note"][data-note="cinnamon"][data-palate-dish="roast-chicken"]';
  ui.click(disclosure+' > summary');
  assert.match(ui.$(scoped).textContent,/cinnamon.*9 profiles/is);
  assert.match(ui.$(option('cinnamon')).textContent,/cinnamon.*14 profiles/is);
  assert.match(ui.$(scoped).getAttribute('aria-label'),/brick oven roasted chicken/i);
  ui.click(scoped);
  assert.equal(ui.$('#resultCount').textContent,'9 profiles');
  const route=new URL(ui.win.location.href).searchParams;
  assert.equal(route.get('dish'),'roast-chicken');assert.equal(route.get('family'),'Whiskey');
  assert.equal(route.get('q'),'cinnamon');assert.equal(route.get('tastingStage'),'Palate');
  assert.equal(route.has('category'),false);
  assert.equal(ui.$(back).hidden,false);
  ui.click(back);
  await until(()=>ui.$('#profileTitle').textContent.includes('Maker'));
  await until(()=>ui.win.document.activeElement.dataset.palateDish==='roast-chicken');
  assert.equal(ui.win.document.activeElement.dataset.note,'cinnamon');
  assert.equal(ui.win.location.href,origin);
  assert.equal(ui.$(disclosure).open,true);
  ui.click(option('cinnamon'));
  assert.equal(ui.$('#resultCount').textContent,'14 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.has('dish'),false);
 }finally{ui.close();}
});
test('selected dish without another matching note is not presented as an alternative or allowed by forged scope',async()=>{
 const ui=await mount('?drink=makers-mark-46&dish=biscuits');
 try{
  ui.click(disclosure+' > summary');
  assert.equal(ui.$('[data-note="cinnamon"][data-palate-dish="biscuits"]'),null);
  const button=ui.$(option('cinnamon'));assert.ok(button);
  const origin=ui.win.location.href;
  button.dataset.palateDish='biscuits';button.click();
  assert.equal(ui.win.location.href,origin);
  button.dataset.palateDish='roast-chicken';button.click();
  assert.equal(ui.win.location.href,origin);
 }finally{ui.close();}
});
