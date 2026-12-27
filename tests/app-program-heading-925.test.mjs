import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const title='#dailyDrinkReferenceTitle';
function submit(ui,query){const field=ui.$('#searchInput');field.value=query;field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('each exact program alias names its published reference and source-row count on first focus',async()=>{
 for(const [query,label,count] of [['happy hour prices','Happy Hour',6],['daily beverage specials','Daily drink specials',6],['bourbon bash monday','Bourbon Bash Mondays',3],['fat tuesday cocktails','Fat Tuesdays',1],['brunch daily drink special','Brunch Special',1],['whiskey flight special','Monthly whiskey flights',1],['brunch high noon bucket','High Noon buckets',1]]){
  const ui=await mount('?family=Wine&q='+encodeURIComponent(query));try{
   assert.equal(ui.$(title).textContent,`${label} · published reference (${count} source row${count===1?'':'s'})`);
   assert.equal(ui.$('#dailyDrinkReference').getAttribute('aria-labelledby'),'dailyDrinkReferenceTitle');
   assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,count);assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');
  }finally{ui.close();}
 }
});
test('changing programs and clearing search never leaves stale reference identity',async()=>{
 const ui=await mount('?family=Wine&q=happy%20hour%20menu');try{
  submit(ui,'fat tuesday drinks');assert.match(ui.$(title).textContent,/^Fat Tuesdays/);assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');
  const field=ui.$('#searchInput');field.value='Cabernet';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$('#dailyDrinkReference').hidden,true);await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Cabernet');
  assert.equal(ui.$(title).textContent,'Published beverage program reference');assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,0);
 }finally{ui.close();}
});
