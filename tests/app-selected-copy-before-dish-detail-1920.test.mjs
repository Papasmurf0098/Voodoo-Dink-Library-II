import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const preceding=(a,b,w)=>Boolean(a.compareDocumentPosition(b)&w.Node.DOCUMENT_POSITION_FOLLOWING);
test('selected dish menu copy and source count precede long detail, with reviewed matches still adjacent to results',async()=>{
 for(const dish of ['cajun-fries-lunch-special','raw-oysters']){
  const u=await mount('?dish='+dish);
  try{
   const panel=u.$('#selectedDish'),home=u.$('#dishSelectedReferenceCopyHome'),count=u.$('#dishItemSourceCount'),summary=panel.querySelector(':scope > p'),matchHome=u.$('#dishSmallCopyHome');
   assert.ok(summary,'dish component summary exists');assert.equal(count.nextElementSibling,home);
   assert.ok(preceding(home,summary,u.win),'menu reference is reachable before full description and menu details');
   assert.equal(panel.querySelector('[data-action="dish-results-jump"]').nextElementSibling,matchHome);
   assert.ok(preceding(matchHome,count,u.win));assert.equal(u.win.document.querySelectorAll('#dishNamedReferenceCopyButton').length,1);
  }finally{u.close();}
 }
});
test('selected menu reference stays available near results for a dish with no reviewed matches',async()=>{
 const u=await mount('?dish=braised-green-beans');try{
  const home=u.$('#dishSelectedReferenceCopyHome'),count=u.$('#dishItemSourceCount'),summary=u.$('#selectedDish > p'),button=u.$('#dishNamedReferenceCopyButton');
  await until(()=>u.$('#resultCount').textContent==='0 profiles');
  assert.equal(count.hidden,true);assert.equal(home.hidden,false);assert.equal(u.$('#dishNamedReferenceCopyButton'),button);
  assert.ok(preceding(home,summary,u.win),'no-match recovery should not bury the menu copy behind details');
 }finally{u.close();}
});
