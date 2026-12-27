import test from 'node:test';
import assert from 'node:assert/strict';
import {exactMenuSectionQuery,drinkProgramStudyScope,exactFoodProgramQuery} from '../js/catalog.js';
import {mount,until} from './app-fixture.mjs';
test('bounded named menu questions stay separate from food scopes and published beverage group charts',()=>{
 for(const [q,section] of [['What are the Happy Hour cocktails?','happy-hour'],['Show me the after dinner drinks','after-dinner'],["What's the Monday wine special?",'monday-wines'],['Prices for frozen cocktails','frozen'],['What are Brunch Cocktails and Bubbles?','brunch']]){
  assert.equal(exactMenuSectionQuery(q),section);assert.equal(drinkProgramStudyScope(q),'');assert.equal(exactFoodProgramQuery(q),'');
 }
 for(const q of ['How much is Happy Hour?','When are Happy Hour cocktails?','What are Happy Hour drinks?','What are Happy Hour oysters?','Show me cocktails','Prices for frozen cocktails today','Is Monday wine special available?'])assert.equal(exactMenuSectionQuery(q),'',q);
});
test('a named cocktail question opens only the exact roster, with clear chart detour and exact original question return',async()=>{
 const words='What are the Happy Hour cocktails?';const ui=await mount('?q='+encodeURIComponent(words));try{
  await until(()=>!ui.$('#menuSectionQueryJump').hidden);assert.equal(ui.$('#dailyDrinkReference').hidden,true);assert.match(ui.$('#menuSectionQueryJump').textContent,/8/);
  const origin=ui.win.location.href;ui.click('#menuSectionQueryJump');assert.equal(ui.$('#resultCount').textContent,'8 profiles');assert.equal(ui.$('#sectionProgramReferenceOpen').hidden,false);
  ui.click('#sectionProgramReferenceOpen');assert.match(ui.$('#dailyDrinkReferenceTitle').textContent,/Happy Hour.*6 source rows/);
  ui.click('#programSearchReturn');await until(()=>!ui.$('#menuSectionQueryReturn').hidden);assert.equal(ui.$('#resultCount').textContent,'8 profiles');
  ui.click('#menuSectionQueryReturn');await until(()=>ui.win.location.href===origin);assert.equal(ui.$('#searchInput').value,words);assert.equal(ui.$('#dailyDrinkReference').hidden,true);assert.match(ui.$('#menuSectionQueryJump').textContent,/8/);
 }finally{ui.close();}
});
