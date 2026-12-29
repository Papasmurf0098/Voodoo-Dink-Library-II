import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const query='Compare prices of Garden District Ceviche at lunch and Voodoo Krewe Snapper at dinner';
const change=(u,q)=>{u.$('#searchInput').value=q;u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));};
async function open(u){await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');}
test('mixed meal exact references reuse one copy action near the heading without burying it beneath two long cards',async()=>{
 const u=await mount('?dish=raw-oysters&q='+encodeURIComponent(query));try{
  await open(u);const b=u.$('#dishNamedReferenceCopyButton'),panel=u.$('#dishNamedPriceReference'),home=u.$('#dishScopedPriceCopyHome'),grid=panel.querySelector('.serving-comparison-grid');
  assert.ok(home&&!home.hidden&&home.contains(b));assert.equal(panel.contains(home),true);
  assert.ok(home.compareDocumentPosition(grid)&u.win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.equal(panel.querySelectorAll('h3:not([hidden])').length,1);
  assert.equal(panel.querySelector('h3:not([hidden])').textContent,'Recorded meal price references');
  assert.ok(panel.querySelector('h3:not([hidden])').compareDocumentPosition(home)&u.win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.equal(u.$('#dishNamedPracticeActions').previousElementSibling,panel);
  assert.equal(b.getAttribute('aria-describedby'),'dishScopedPricePairScope');
  let copy='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copy=t}});
  b.focus();u.click('#dishNamedReferenceCopyButton');await until(()=>copy.length>0);assert.match(copy,/Ceviche[\s\S]*Snapper/);
  assert.equal(u.win.document.querySelectorAll('#dishNamedReferenceCopyButton').length,1);
  change(u,'How much is Filet at dinner?');await until(()=>u.$('#dishNamedPriceCopy').hidden);assert.equal(home.hidden,true);await open(u);
  assert.equal(u.$('#dishNamedReferenceCopyButton'),b);assert.equal(u.$('#dishNamedReferenceCopyHome').contains(b),true);
  assert.equal(u.$('#dishScopedPricePairHeading').hidden,true);
  change(u,'Compare prices of Watermelon Salad at brunch and Voodoo Krewe Snapper at dinner');await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
  assert.equal(home.hidden,true);assert.equal(u.$('#dishNamedPriceCopy').hidden,true);assert.equal(panel.querySelectorAll('.meal-price-comparison-card').length,2);
  assert.equal(panel.querySelectorAll('h3:not([hidden])').length,1);
 }finally{u.close();}
});
test('mixed meal copy fallback and focused source survive a stable sort without replacing either node',async()=>{
 const u=await mount('?dish=raw-oysters&q='+encodeURIComponent(query));try{
  await open(u);const b=u.$('#dishNamedReferenceCopyButton'),field=u.$('#dishNamedPriceCopyText'),first=u.$('.meal-price-comparison-card a'),sort=u.$('#sortSelect');
  Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}});u.click('#dishNamedReferenceCopyButton');await until(()=>!u.$('#dishNamedPriceCopyFallback').hidden);
  const value=field.value;assert.ok(value.includes('Garden District Ceviche'));assert.equal(u.win.document.activeElement,field);
  sort.value='abv-asc';sort.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  assert.equal(u.$('#dishNamedReferenceCopyButton'),b);assert.equal(u.$('#dishNamedPriceCopyText'),field);assert.equal(field.value,value);assert.equal(u.win.document.activeElement,field);assert.equal(u.$('#dishNamedPriceCopyFallback').hidden,false);
  first.focus();sort.value='name-desc';sort.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$('.meal-price-comparison-card a'),first);assert.equal(u.win.document.activeElement,first);
 }finally{u.close();}
});
