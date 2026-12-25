import test from 'node:test';
import assert from 'node:assert/strict';
import{mount,until}from'./app-fixture.mjs';
const shortcut='[data-action="compare-same-strength"]',dish='[data-action="compare-dish-scope"]';
test('same recorded strength shortcut keeps explicit dish scope and places exact proof in the comparison input',async()=>{
 const ui=await mount('?drink=evan-williams-bottled-in-bond-100-proof&dish=roast-chicken');
 try{
  ui.click('#profileCompare summary');
  assert.equal(ui.$(shortcut).textContent,'Same 100 proof reference (19)');
  ui.click(dish);assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$(shortcut).textContent,'Same 100 proof reference (18)');
  const route=ui.win.location.href;ui.click(shortcut);
  assert.equal(ui.$('#compareSearch').value,'100 proof');assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.match(ui.$('#compareStatus').textContent,/of 18 reviewed suggestions.*Brick Oven Roasted Chicken.*100 proof/is);
  assert.equal(ui.$(shortcut).hidden,true);assert.equal(ui.win.document.activeElement,ui.$('#compareStatus'));
  assert.equal(ui.win.location.href,route);assert.match(ui.$('#profileTitle').textContent,/Evan Williams/);
  const input=ui.$('#compareSearch');input.value='';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$(shortcut).hidden,false);assert.equal(ui.$(shortcut).textContent,'Same 100 proof reference (18)');
 }finally{ui.close();}
});
test('shortcut uses brewery reference ABV, never menu discrepancy or unverified/unique strength',async()=>{
 const beer=await mount('?drink=bud-light');
 try{
  beer.click('#profileCompare summary');
  assert.equal(beer.$(shortcut).textContent,'Same 4.2% ABV reference (2)');
  beer.click(shortcut);assert.equal(beer.$('#compareSearch').value,'4.2% ABV');
  assert.match(beer.$('#compareStatus').textContent,/of 2 matches.*4.2% ABV/);
 }finally{beer.close();}
 for(const id of ['ron-zacapa-no-23','caymus','1792-small-batch']){
  const ui=await mount('?drink='+id);
  try{ui.click('#profileCompare summary');assert.equal(ui.$(shortcut).hidden,true,id);}finally{ui.close();}
 }
});


test('same-strength count follows live Saved scope changes and hidden shortcut returns focus without activating search',async()=>{
 const key='nightcap:v2:favorites',origin='evan-williams-bottled-in-bond-100-proof',same='colonel-eh-taylor-jr-small-batch',other='eagle-rare-10-year';
 const ui=await mount('?scope=favorites',{storage:{[key]:[origin,same,other]}});
 try{
  ui.click('[data-drink-id="'+origin+'"]');await until(()=>ui.$('#profileTitle'));
  ui.click('#profileCompare summary');ui.click('[data-action="compare-library-scope"]');
  assert.equal(ui.$(shortcut).textContent,'Same 100 proof reference (1)');
  ui.$(shortcut).focus();
  ui.win.localStorage.setItem(key,JSON.stringify([origin,other]));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
  assert.equal(ui.$(shortcut).hidden,true);assert.equal(ui.win.document.activeElement,ui.$('#compareStatus'));
  assert.equal(ui.$('#compareSearch').value,'');assert.equal(ui.$('[data-action="compare-library-scope"]').getAttribute('aria-pressed'),'true');
  assert.equal(ui.$('#compareResults').children.length,1);
  ui.win.localStorage.setItem(key,JSON.stringify([origin,same,other]));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
  assert.equal(ui.$(shortcut).hidden,false);assert.equal(ui.$(shortcut).textContent,'Same 100 proof reference (1)');
  assert.equal(ui.win.document.activeElement,ui.$('#compareStatus'));
 }finally{ui.close();}
});
