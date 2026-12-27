import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const query=(ui,q)=>{const i=ui.$('#compareSearch');i.value=q;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('comparison regular price results expose the matching dated menu source directly, never for ordinary or empty queries',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');try{
  ui.click('#profileCompare summary');const source=()=>ui.$('#comparePriceSource');assert.equal(source()?.hidden,true);
  query(ui,'$13.99');const a=source();assert.equal(a.hidden,false);assert.equal(a.href,'https://voodoobayou.com/menu/');assert.equal(a.target,'_blank');assert.match(a.rel,/noopener/);assert.match(a.textContent,/menu source/i);assert.match(ui.$('#compareStatus').textContent,/Checked 2026-12-26/);
  a.focus();query(ui,'$13.99');assert.equal(source(),a);assert.equal(ui.win.document.activeElement,a);
  query(ui,'$9999');assert.equal(a.hidden,true);assert.equal(a.hasAttribute('href'),false);assert.equal(ui.win.document.activeElement,ui.$('#compareSearch'));assert.match(ui.$('#compareStatus').textContent,/no published regular price matches/i);
  query(ui,'$13.99');assert.equal(a.hidden,false);ui.click('[data-compare-id="bourbon-peach-tea"]');query(ui,'Bourbon Peach Tea');assert.equal(a.hidden,true);assert.equal(ui.$('#compareOutput').dataset.compareId,'bourbon-peach-tea');
 }finally{ui.close();}
});
test('price source follows exact library section, survives candidate selection and stays hidden for special-only amounts',async()=>{
 const ui=await mount('?drink=breakfast-old-fashioned&family=Cocktail&menuSection=brunch');try{
  ui.click('#profileCompare summary');ui.click('[data-action="compare-library-scope"]');query(ui,'$18');assert.equal(ui.$('#comparePriceSource')?.hidden,false);assert.equal(ui.$('#compareResults').children.length,2);
  query(ui,'$17.99');assert.equal(ui.$('#comparePriceSource').hidden,true);assert.equal(ui.$('#comparePriceSource').hasAttribute('href'),false);assert.equal(ui.$('#compareResults').children.length,0);
  query(ui,'$18');ui.click('[data-compare-id="bottomless-mimosa"]');assert.equal(ui.$('#comparePriceSource').hidden,false);
  assert.equal(ui.$('[data-action="compare-library-scope"]').getAttribute('aria-pressed'),'true');
 }finally{ui.close();}
});
test('same-tab checkpoint restores exact source focus; copied public route has no private price search',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');let history,route;try{
  ui.click('#profileCompare summary');query(ui,'$13.99');ui.$('#comparePriceSource').focus();history=structuredClone(ui.win.history.state);route=ui.win.location.search;
  assert.equal(history.voodoo.compareFocus,'price-source');assert.equal(history.voodoo.compareQuery,'$13.99');assert.doesNotMatch(route,/13\.99/);
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:history});try{await until(()=>restored.win.document.activeElement===restored.$('#comparePriceSource'));assert.equal(restored.$('#comparePriceSource').hidden,false);assert.equal(restored.$('#compareSearch').value,'$13.99');}finally{restored.close();}
 const shared=await mount(route);try{assert.equal(shared.$('#comparePriceSource').hidden,true);assert.equal(shared.$('#compareSearch').value,'');}finally{shared.close();}
});
