import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const q='Which beers under $8 have citrus on the palate?',section='#comparePriceTastingContext',heading='#comparePriceTastingTitle',scope='[data-action="compare-library-scope"]';
test('selecting an exact candidate brings the verified matched answer in front of the ordinary comparison controls and focuses its heading',async()=>{
 const u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent(q));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="voodoo-ranger"]');
  const answer=u.$(section),title=u.$(heading),output=u.$('#compareOutput');
  assert.equal(answer.hidden,false);assert.equal(title.getAttribute('tabindex'),'-1');assert.equal(u.win.document.activeElement,title);
  assert.ok(answer.compareDocumentPosition(output.querySelector('.compare-name-row'))&u.win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.ok(answer.compareDocumentPosition(output.querySelector('[data-action="compare-jump-strength"]'))&u.win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.match(answer.textContent,/Candidate.*Voodoo Ranger.*\$7 each.*Palate.*citrus/is);assert.match(answer.textContent,/not verified venue taste/i);assert.match(answer.textContent,/Origin not evaluated/i);
  assert.equal(u.win.history.state.voodoo.compareFocus,'price-tasting-heading');
  assert.ok(output.querySelector('#compareHeading'));assert.ok(output.querySelector('#compareMenuPriceReference'));
 }finally{u.close()}
});
test('ordinary selection keeps the general comparison heading and stale evidence cannot retain focus',async()=>{
 const u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent(q));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="voodoo-ranger"]');assert.equal(u.win.document.activeElement,u.$(heading));
  const field=u.$('#compareSearch');field.value='Juicy Haze';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  assert.equal(u.$(section).hidden,true);assert.notEqual(u.win.document.activeElement.id,'comparePriceTastingTitle');
  u.click('#compareResults [data-compare-id="voodoo-ranger"]');assert.equal(u.win.document.activeElement,u.$('#compareHeading'));assert.equal(u.$(section).hidden,true);
 }finally{u.close()}
});
test('same-tab reload restores the existing exact answer focus token only if evidence remains valid',async()=>{
 let u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent(q)),path,saved;
 try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="voodoo-ranger"]');path=u.win.location.search;saved=structuredClone(u.win.history.state);assert.equal(saved.voodoo.compareFocus,'price-tasting-heading');
 }finally{u.close()}
 u=await mount(path,{initialHistory:saved});try{assert.equal(u.$(section).hidden,false);await until(()=>u.win.document.activeElement===u.$(heading));}finally{u.close()}
 const changed=structuredClone(saved);changed.voodoo.compareQuery='Juicy Haze';
 u=await mount(path,{initialHistory:changed});try{assert.equal(u.$(section).hidden,true);assert.notEqual(u.win.document.activeElement.id,'comparePriceTastingTitle');}finally{u.close()}
});
