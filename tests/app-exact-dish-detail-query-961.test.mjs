import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='#foodProgramQueryJump';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('exact ingredient question opens only the recorded dish detail without selecting a pairing dish',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const words="What's in Crabcake Benedict?";submit(ui,words);assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/Recorded.*Crabcake Benedict.*1 dish/i);assert.equal(ui.$('#pairingQuestionJump').hidden,true);assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');
  const route=ui.win.location.href;ui.click(jump);assert.equal(ui.$('#dishLookupResults [data-dish="crab-benedict"]').hidden,false);assert.equal(ui.win.document.querySelectorAll('#dishLookupResults [data-dish]').length,1);assert.equal(ui.$('#dishExactMatchToggle').hidden,true);assert.match(ui.$('#dishLookupResults').textContent,/jumbo lump crab cake.*fried green tomatoes.*poached eggs.*Cajun hollandaise/i);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#searchInput').value,words);assert.equal(ui.win.location.href,route);assert.equal(ui.$('#foodProgramQueryReturn').hidden,false);ui.click('#foodProgramQueryReturn');assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{ui.close();}
});
test('ordinary detail question does not infer a partial or special dish, allergy, product or private collection',async()=>{
 for(const route of ['?q=What%20is%20in%20Crabcake','?q=What%20is%20in%20Happy%20Hour%20oysters','?q=What%20is%20in%20Crabcake%20Benedict%20without%20shellfish','?q=What%20is%20in%20Black%20Magic%20Lemonade','?scope=favorites&q=What%20is%20in%20Gumbo']){
  const ui=await mount(route);try{assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}
 }
});
test('exact named side detail isolates one dish from component matches and can recover after broadening local lookup',async()=>{
 const ui=await mount('?family=Wine');try{
  submit(ui,'What comes with Watermelon Salad?');ui.click(jump);assert.equal(ui.win.document.querySelectorAll('#dishLookupResults [data-dish]').length,1);assert.ok(ui.$('#dishLookupResults [data-dish="watermelon"]'));assert.match(ui.$('#dishExactMatchToggle').textContent,/Show all 4 matching dishes/);ui.click('#dishExactMatchToggle');assert.equal(ui.win.document.querySelectorAll('#dishLookupResults [data-dish]').length,4);assert.match(ui.$(jump).textContent,/Recorded Watermelon Salad menu detail/);ui.click(jump);assert.equal(ui.win.document.querySelectorAll('#dishLookupResults [data-dish]').length,1);assert.equal(ui.$('#dishSelect').value,'');assert.equal(ui.$('#searchInput').value,'What comes with Watermelon Salad?');
 }finally{ui.close();}
});
