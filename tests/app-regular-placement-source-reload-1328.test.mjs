import test from 'node:test';
import assert from 'node:assert/strict';
import{mount,until}from'./app-fixture.mjs';
async function capture(){
 const u=await mount('?family=Cocktail&menuSection=brunch');
 try{
  u.click('#regularPriceScanToggle');u.click('#drinkRegularPriceComparison summary');
  const b=u.$('#drinkRegularPriceComparison [data-drink-id="bottomless-mimosa"]');
  b.closest('details').querySelector('summary').click();b.focus();b.click();
  await until(()=>u.win.document.activeElement===u.$('#profilePriceLookup'));
  const source=u.$('#profilePriceLookup a');source.focus();
  const target=u.win.location.search,initialHistory=structuredClone(u.win.history.state);
  u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  return {target,initialHistory,initialBackEntry:{route:u.win.location.search,state:structuredClone(u.win.history.state)}};
 }finally{u.close();}
}
test('reload retains exact selected regular amount and the focused dated source, not a promotion',async()=>{
 const m=await capture(),v=await mount(m.target,m);
 try{
  assert.match(v.$('#profilePriceLookup').textContent,/Selected regular price placement.*\$18 per person/is);
  assert.doesNotMatch(v.$('#profilePriceLookup').textContent,/\$17\.99/);
  await until(()=>v.win.document.activeElement===v.$('#profilePriceLookup a'));
  assert.match(v.$('#profilePriceLookup a').href,/voodoobayou\.com\/menu/);
 }finally{v.close();}
});
