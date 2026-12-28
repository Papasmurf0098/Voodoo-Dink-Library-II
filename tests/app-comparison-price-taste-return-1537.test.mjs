import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const query='Which beers under $8 have citrus on the palate?',section='#comparePriceTastingContext',back='[data-action="compare-return-price-tasting-candidates"]',scope='[data-action="compare-library-scope"]';
async function selected(){const u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent(query));if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="voodoo-ranger"]');return u}
test('return from exact matched answer focuses the current candidate result status without clearing anything',async()=>{
 const u=await selected();try{
  const b=u.$(back);assert.ok(b);assert.equal(b.getAttribute('aria-controls'),'compareResults');assert.ok(u.$(section).contains(b));
  const before=u.win.location.href;u.click(back);assert.equal(u.win.document.activeElement,u.$('#compareStatus'));assert.equal(u.win.location.href,before);
  assert.equal(u.$('#compareOutput').dataset.compareId,'voodoo-ranger');assert.equal(u.$(scope).getAttribute('aria-pressed'),'true');assert.equal(u.$('#compareSearch').value,'');assert.equal(u.$('#searchInput').value,query);
  assert.equal(u.win.history.state.voodoo.compareFocus,'status');assert.equal(u.$(section).hidden,false);
 }finally{u.close()}
});
test('ordinary or changed lookup has no exact-return control and a stale detached button cannot navigate',async()=>{
 const u=await selected();try{
  const button=u.$(back),field=u.$('#compareSearch');assert.ok(button);field.focus();field.value='Juicy Haze';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  assert.equal(u.$(section).hidden,true);assert.equal(u.$(back),null);
  button.click();assert.equal(u.win.document.activeElement,field);assert.equal(u.$('#compareOutput').dataset.compareId,'voodoo-ranger');
  u.click('#compareResults [data-compare-id="voodoo-ranger"]');assert.equal(u.$(back),null);
 }finally{u.close()}
});
test('same-tab reload can restore the candidate result status with the original exact selection and answer',async()=>{
 let u=await selected(),path,saved;try{u.click(back);path=u.win.location.search;saved=structuredClone(u.win.history.state);}finally{u.close()}
 u=await mount(path,{initialHistory:saved});try{assert.equal(u.$(section).hidden,false);assert.equal(u.$(scope).getAttribute('aria-pressed'),'true');await until(()=>u.win.document.activeElement===u.$('#compareStatus'));assert.ok(u.$(back));}finally{u.close()}
});
