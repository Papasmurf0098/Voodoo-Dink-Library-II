import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,pause} from './app-fixture.mjs';
const choose=(ui,query,id)=>{
 ui.$('#profileCompare').open=true;
 const input=ui.$('#compareSearch');input.value=query;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
 ui.click('[data-compare-id="'+id+'"]');
};
const checkpoint=ui=>JSON.parse(JSON.stringify(ui.win.history.state));
const cook='?drink=fortunate-son',cake='?drink=fortunate-son&compare=snake-oil-saloon';
async function mountRecipe(url=cake){
 const ui=await mount(url);
 await until(()=>ui.$('#compareTraining'));
 return ui;
}
test('explicit original build jump checkpoints disclosure, reading position and exact focus before debounce or pagehide',async()=>{
 let scroller;
 const ui=await mount(cake,{onScrollIntoView:()=>{if(scroller)scroller.scrollTop=3450;}});
 let saved,route;
 try{
  await until(()=>ui.$('#compareTraining'));
  scroller=ui.$('.profile-scroll');
  assert.equal(ui.$('#compareTraining').open,false);
  ui.click('[data-action="compare-jump-recipe"]');
  assert.equal(ui.$('#compareTraining').open,true);
  assert.equal(ui.win.document.activeElement,ui.$('#compareTraining > summary'));
  saved=checkpoint(ui);route=ui.win.location.search;
  assert.equal(saved.voodoo.compareId,'snake-oil-saloon');
  assert.equal(saved.voodoo.compareTrainingOpen,true);
  assert.equal(saved.voodoo.profileScroll,3450);
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:saved});
 try{
  await until(()=>restored.win.document.activeElement===restored.$('#compareTraining > summary'));
  assert.equal(restored.$('#compareTraining').open,true);
  assert.equal(restored.$('.profile-scroll').scrollTop,3450);
  assert.equal(restored.$('#compareOutput').dataset.compareId,'snake-oil-saloon');
  assert.match(restored.$('#compareTraining').textContent,/Original training page 15.*Original training page 11/s);
 }finally{restored.close();}
});
test('explicit recorded list and original build return restore their actual focus, not generic Library',async()=>{
 const ui=await mountRecipe();let recorded,returned,route;
 try{
  ui.click('[data-action="compare-jump-recipe"]');
  ui.click('[data-action="compare-jump-recorded"]');
  assert.equal(ui.win.document.activeElement,ui.$('#compareIngredientRow h4'));
  recorded=checkpoint(ui);
  ui.click('#compareIngredientRow [data-action="compare-return-recipe"]');
  assert.equal(ui.win.document.activeElement,ui.$('[data-action="compare-jump-recipe"]'));
  returned=checkpoint(ui);route=ui.win.location.search;
  assert.notEqual(recorded.voodoo.compareFocus,returned.voodoo.compareFocus);
 }finally{ui.close();}
 for(const [saved,selector] of [[recorded,'#compareIngredientRow h4'],[returned,'[data-action="compare-jump-recipe"]']]){
  const restored=await mount(route,{initialHistory:saved});
  try{
   await until(()=>restored.win.document.activeElement===restored.$(selector));
   assert.equal(restored.$('#compareTraining').open,true);
   assert.equal(restored.$('#compareOutput').dataset.compareId,'snake-oil-saloon');
  }finally{restored.close();}
 }
});
test('comparison selection, compare-only dish change and Clear checkpoint immediately without altering public route',async()=>{
 const ui=await mount('?drink=makers-mark&dish=roast-chicken');let selected,changed,cleared,route;
 try{
  route=ui.win.location.search;
  choose(ui,'Woodford Reserve Rye','woodford-reserve-rye');
  selected=checkpoint(ui);
  assert.equal(selected.voodoo.compareId,'woodford-reserve-rye');
  const dish=ui.$('#compareDishSelect');dish.focus();dish.value='waffles';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  changed=checkpoint(ui);
  assert.equal(changed.voodoo.compareDish,'waffles');
  assert.equal(ui.win.location.search,route);
  ui.click('[data-action="compare-clear"]');
  cleared=checkpoint(ui);
  assert.equal(cleared.voodoo.compareId,'');
  assert.equal(cleared.voodoo.compareTrainingOpen,false);
 }finally{ui.close();}
 for(const [saved,selector] of [[selected,'#compareHeading'],[changed,'#compareDishSelect'],[cleared,'#compareSearch']]){
  const restored=await mount(route,{initialHistory:saved});
  try{
   await until(()=>restored.win.document.activeElement===restored.$(selector));
   assert.equal(restored.$('#profileCompare').open,true);
   assert.equal(restored.win.location.search,route);
   if(selector==='#compareDishSelect')assert.equal(restored.$(selector).value,'waffles');
   if(selector==='#compareSearch')assert.equal(restored.$('#compareOutput').hidden,true);
  }finally{restored.close();}
 }
});
test('comparison pairing and independent tasting source jumps restore field focus only for the current valid comparison',async()=>{
 const ui=await mount('?drink=makers-mark&dish=roast-chicken');let pairing,tasting,route;
 try{
  choose(ui,'Woodford Reserve Rye','woodford-reserve-rye');
  ui.click('[data-action="compare-jump-pairings"]');
  pairing=checkpoint(ui);
  assert.equal(ui.win.document.activeElement,ui.$('#comparePairingRow h4'));
  ui.click('[data-action="compare-jump-tasting"]');
  tasting=checkpoint(ui);
  assert.equal(ui.win.document.activeElement,ui.$('#compareIndependentTastingTitle'));
  route=ui.win.location.search;
 }finally{ui.close();}
 for(const [saved,selector] of [[pairing,'#comparePairingRow h4'],[tasting,'#compareIndependentTastingTitle']]){
  const restored=await mount(route,{initialHistory:saved});
  try{await until(()=>restored.win.document.activeElement===restored.$(selector));assert.equal(restored.$('#compareOutput').dataset.compareId,'woodford-reserve-rye');}
  finally{restored.close();}
 }
});
test('stale comparison focus in a closed disclosure does not reopen or target hidden controls',async()=>{
 const ui=await mountRecipe();let saved,route;
 try{
  ui.click('[data-action="compare-jump-recipe"]');
  saved=checkpoint(ui);route=ui.win.location.search;
  saved.voodoo.compareOpen=false;
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:saved});
 try{
  await until(()=>restored.win.document.activeElement===restored.$('.profile-back'));
  assert.equal(restored.$('#profileCompare').open,false);
 }finally{restored.close();}
});

test('native comparison summary toggle checkpoints before a later scroll and retains a deliberately closed build',async()=>{
 const ui=await mountRecipe();let snapshot,route;
 try{
  await until(()=>ui.win.document.activeElement===ui.$('#compareHeading'));
  const detail=ui.$('#compareTraining');
  const toggle=()=>new Promise(resolve=>{
   detail.addEventListener('toggle',resolve,{once:true});
   ui.click('#compareTraining > summary');
  });
  await toggle();
  assert.equal(detail.open,true);
  assert.equal(checkpoint(ui).voodoo.compareTrainingOpen,true);
  await toggle();
  assert.equal(detail.open,false);
  snapshot=checkpoint(ui);route=ui.win.location.search;
  assert.equal(snapshot.voodoo.compareTrainingOpen,false);
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:snapshot});
 try{
  await until(()=>restored.win.document.activeElement===restored.$('#compareTraining > summary'));
  assert.equal(restored.$('#compareTraining').open,false);
 }finally{restored.close();}
});
test('pending scroll writes stay coalesced but hidden app visibility flushes the exact comparison reading position',async()=>{
 const ui=await mountRecipe();
 try{
  ui.click('[data-action="compare-jump-recipe"]');
  const scroll=ui.$('.profile-scroll'),real=ui.win.history.replaceState.bind(ui.win.history);
  let writes=0;ui.win.history.replaceState=(...args)=>{writes++;return real(...args);};
  for(let i=1;i<=80;i++){scroll.scrollTop=1000+i;scroll.dispatchEvent(new ui.win.Event('scroll'));}
  assert.equal(writes,0);
  Object.defineProperty(ui.win.document,'visibilityState',{value:'hidden',configurable:true});
  ui.win.document.dispatchEvent(new ui.win.Event('visibilitychange'));
  assert.equal(writes,1);
  assert.equal(checkpoint(ui).voodoo.profileScroll,1080);
  assert.equal(checkpoint(ui).voodoo.compareTrainingOpen,true);
  await pause(500);assert.equal(writes,1);
  assert.equal(ui.win.document.activeElement,ui.$('#compareTraining > summary'));
 }finally{ui.close();}
});
test('stale source token cannot focus a missing build in a different comparison',async()=>{
 const ui=await mountRecipe();let saved,route;
 try{
  ui.click('[data-action="compare-jump-recipe"]');
  saved=checkpoint(ui);route=ui.win.location.search;
  saved.voodoo.compareId='makers-mark';
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:saved});
 try{
  await until(()=>restored.win.document.activeElement===restored.$('#compareHeading'));
  assert.equal(restored.$('#compareOutput').dataset.compareId,'makers-mark');
  assert.equal(restored.$('#compareTraining'),null);
 }finally{restored.close();}
});

test('malformed prior comparison focus token is ignored without evaluating arbitrary selector or losing comparison',async()=>{
 const ui=await mountRecipe();let saved,route;
 try{
  ui.click('[data-action="compare-jump-recipe"]');
  saved=checkpoint(ui);route=ui.win.location.search;
  saved.voodoo.compareFocus={toString:null,valueOf:null};
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:saved});
 try{
  await until(()=>restored.win.document.activeElement===restored.$('.profile-back'));
  assert.equal(restored.$('#compareOutput').dataset.compareId,'snake-oil-saloon');
  assert.equal(restored.$('#compareTraining').open,true);
 }finally{restored.close();}
});
