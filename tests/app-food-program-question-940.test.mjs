import test from 'node:test';
import assert from 'node:assert/strict';
import {exactFoodProgramQuery} from '../js/catalog.js';
import {mount,until} from './app-fixture.mjs';
test('bounded natural questions recognize only an already exact named published food scope',()=>{
 const examples=[
 ['How much are the Happy Hour oysters?','program:happy-hour-oysters'],["What's You Pick Two?",'program:you-pick-2'],['Show me the Fat Tuesday food specials','program:fat-tuesdays'],['What are Wild Oyster Wednesdays?','program:wild-oyster-wednesday'],['Prices for Prime Rib Thursday','program:prime-rib-thursday'],['Show Happy Hour wings','program:happy-hour-wings']];
 for(const [words,scope] of examples)assert.equal(exactFoodProgramQuery(words),scope,words);
 for(const words of ['How much is Happy Hour?','How much are oysters?','What are Happy Hour cocktails?','Do Happy Hour oysters have gluten?','How much are Happy Hour oysters today?','How much is You Pick 2 and beer?','what is constructor','show me Happy Hour','what is Fat Tuesday drinks','Happy Hour oyster allergy','price of wings'])assert.equal(exactFoodProgramQuery(words),'',words);
});
test('exact question offers the same counted menu source without modifying entered words or pairing filters',async()=>{
 const words='How much are the Happy Hour oysters?';
 const ui=await mount('?family=Wine&q='+encodeURIComponent(words));try{
  await until(()=>!ui.$('#foodProgramQueryJump').hidden);assert.match(ui.$('#foodProgramQueryJump').textContent,/4 dishes/);assert.equal(ui.$('#searchInput').value,words);
  const route=ui.win.location.href;assert.equal(ui.$('#resultCount').textContent,'0 profiles');ui.click('#foodProgramQueryJump');assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour-oysters');assert.equal(ui.win.location.href,route);assert.equal(ui.$('#searchInput').value,words);assert.equal(ui.$('#dishLookupCount').textContent,'4 dishes · Showing 4');assert.equal(ui.$('#foodProgramQueryReturn').hidden,false);
 }finally{ui.close();}
});
