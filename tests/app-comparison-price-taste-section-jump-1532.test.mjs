import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
const query='Which beers under $8 have citrus on the palate?',jump='#profileSections [data-profile-section="profileCompare"]',scope='[data-action="compare-library-scope"]';
test('existing Compare section shortcut explicitly opens exact current price and tasting matches with no extra scope tap',async()=>{
 const u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent(query));try{
  assert.match(u.$(jump).textContent,/Compare current price and tasting matches/i);
  if(!u.$('#profileSections').open)u.click('#profileSections summary');
  u.click(jump);assert.equal(u.$('#profileSections').open,false);assert.equal(u.$('#profileCompare').open,true);
  assert.equal(u.$(scope).getAttribute('aria-pressed'),'true');assert.equal(u.$('#compareSearch').value,'');
  const choices=[...u.win.document.querySelectorAll('#compareResults [data-compare-id]')];assert.deepEqual(choices.map(x=>x.dataset.compareId),['voodoo-ranger']);assert.match(choices[0].textContent,/\$7 each.*Palate.*citrus/is);
  assert.equal(u.win.history.state.voodoo.compareLibraryScope,'1');
 }finally{u.close()}
});
test('ordinary price, unmatched profile and a sole exact match retain the unrestricted Compare section shortcut',async()=>{
 for(const route of ['?drink=funky-buddha-floridian&q='+encodeURIComponent('Which beers under $8?'),'?drink=bud-light&q='+encodeURIComponent(query),'?drink=funky-buddha-floridian&q='+encodeURIComponent('Which beers under $8 have citrus in the body and pair with Chicken and Biscuit?')]){
  const u=await mount(route);try{const b=u.$(jump);assert.ok(b,route);assert.equal(b.textContent,'Compare');}finally{u.close()}
 }
});
test('the explicitly labeled match shortcut does not commit a composing local query and resets only candidate scope once chosen',async()=>{
 const u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent(query));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');
  const f=u.$('#compareSearch');f.value='Juicy Haze';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  assert.equal(u.$('#compareResults [data-compare-id]').querySelector('.compare-tasting-match'),null);
  if(!u.$('#profileSections').open)u.click('#profileSections summary');
  f.dispatchEvent(new u.win.CompositionEvent('compositionstart',{bubbles:true}));u.click(jump);
  assert.equal(f.value,'Juicy Haze');assert.equal(u.$('#profileSections').open,true);
  f.dispatchEvent(new u.win.CompositionEvent('compositionend',{bubbles:true}));u.click(jump);
  assert.equal(f.value,'');assert.equal(u.$('#searchInput').value,query);assert.equal(u.$(scope).getAttribute('aria-pressed'),'true');
  assert.match(u.$('#compareResults').textContent,/\$7 each.*Palate.*citrus/is);
 }finally{u.close()}
});
