import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const query=(ui,q)=>{const i=ui.$('#searchInput');i.value=q;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('empty regular price lookup clears only price, preserving family and selected dish',async()=>{
 const ui=await mount('?family=Beer&dish=frenchmen-fried-oysters&q=%249999');
 try{
  await until(()=>ui.$('.empty-state'));assert.match(ui.$('.empty-state h2').textContent,/No matching published regular prices/i);
  assert.equal(ui.$('.empty-state [data-action="training-search"]'),null);
  const button=ui.$('[data-action="clear-price-query-only"]');assert.ok(button);const count=Number(button.textContent.match(/\((\d+)\)/)[1]);assert.ok(count>0);
  ui.click('[data-action="clear-price-query-only"]');assert.equal(ui.$('#searchInput').value,'');assert.equal(ui.$('#resultCount').textContent,count+' profiles');
  const route=new URL(ui.win.location.href).searchParams;assert.equal(route.get('family'),'Beer');assert.equal(route.get('dish'),'frenchmen-fried-oysters');assert.equal(route.has('q'),false);
  assert.equal(ui.$('#drinkPriceLookupScope').hidden,true);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
 }finally{ui.close();}
});
test('price recovery hides stale actions during debounce and does not offer training or clear unrelated filters',async()=>{
 const ui=await mount('?family=Beer&q=%249999');
 try{
  await until(()=>ui.$('[data-action="clear-price-query-only"]'));const stale=ui.$('[data-action="clear-price-query-only"]');
  query(ui,'Stella');assert.equal(stale.hidden,true);stale.click();await until(()=>ui.$('[data-card-id="stella"]'));
  assert.equal(ui.$('#searchInput').value,'Stella');assert.equal(ui.$('[data-action="clear-price-query-only"]'),null);
  query(ui,'no such drink zz');await until(()=>ui.$('.empty-state [data-action="training-search"]'));assert.equal(ui.$('[data-action="clear-price-query-only"]'),null);
 }finally{ui.close();}
});
test('price-only recovery counts and preserves a private Saved group',async()=>{
 const key='nightcap:v2:saved-groups',saved='nightcap:v2:favorites',storage={[saved]:['stella','verdita'],[key]:[{name:'Shift training',ids:['stella']}]};
 const ui=await mount('?scope=favorites',{storage});try{
  const picker=ui.$('#savedGroupSelect');const group=[...picker.options].find(o=>o.textContent.includes('Shift training'));picker.value=group.value;picker.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  query(ui,'$9999');await until(()=>ui.$('[data-action="clear-price-query-only"]'));assert.match(ui.$('[data-action="clear-price-query-only"]').textContent,/\(1\)/);ui.click('[data-action="clear-price-query-only"]');
  assert.equal(picker.value,group.value);assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.ok(ui.$('[data-card-id="stella"]'));assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),storage[key]);assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(saved)),storage[saved]);assert.doesNotMatch(ui.win.location.href,/Shift|group=/i);
 }finally{ui.close();}
});
