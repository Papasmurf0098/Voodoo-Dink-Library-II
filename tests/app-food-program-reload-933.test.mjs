import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const q='?family=Wine&q=happy%20hour%20oysters';
const food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
test('exact food local scope survives interrupted reload and optional food recovery without automatic focus',async()=>{
 let ui=await mount(q),snap;try{
  await until(()=>!ui.$('#foodProgramQueryJump').hidden);ui.click('#foodProgramQueryJump');
  const field=ui.$('#dishLookupInput');field.value='oysters';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));const matches=ui.$('#dishMatchesOnly');matches.checked=true;matches.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  snap=ui.win.history.state;assert.equal(snap.voodoo.dishLookup.service,'program:happy-hour-oysters');assert.equal(snap.voodoo.dishLookup.query,'oysters');assert.equal(snap.voodoo.dishLookup.only,true);
 }finally{ui.close();}
 let release;const delayed=new Promise(resolve=>release=resolve);
 ui=await mount(q,{initialHistory:snap,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$('#dishLookup').hidden,true);ui.$('#searchInput').focus();
  release(food());await until(()=>!ui.$('#foodProgramQueryJump').hidden);
  assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour-oysters');assert.equal(ui.$('#dishLookupInput').value,'oysters');assert.equal(ui.$('#dishMatchesOnly').checked,true);assert.equal(ui.$('#foodProgramQueryReturn').hidden,false);assert.equal(ui.win.document.activeElement.id,'searchInput');assert.equal(ui.win.history.state.voodoo.dishLookup.service,'program:happy-hour-oysters');
 }finally{release(food());ui.close();}
});
test('reloading again before optional menu recovers does not discard validated same-tab lookup checkpoint',async()=>{
 let ui=await mount(q),snap,canonical;try{await until(()=>!ui.$('#foodProgramQueryJump').hidden);ui.click('#foodProgramQueryJump');const f=ui.$('#dishLookupInput');f.value='oysters';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));snap=ui.win.history.state;canonical=ui.win.location.search;}finally{ui.close();}
 ui=await mount(canonical,{initialHistory:snap,fetch:async path=>path.endsWith('food.json')?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{await until(()=>!ui.$('#foodProgramQueryRetry').hidden);assert.equal(ui.$('#dishLookup').hidden,true);snap=ui.win.history.state;assert.equal(snap.voodoo.dishLookup.service,'program:happy-hour-oysters');assert.equal(snap.voodoo.dishLookup.query,'oysters');}finally{ui.close();}
 ui=await mount(canonical,{initialHistory:snap});try{assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.$('#dishLookupInput').value,'oysters');assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour-oysters');assert.equal(ui.$('#foodProgramQueryReturn').hidden,false);}finally{ui.close();}
});
test('spoken-number and explicit food-menu aliases open only their exact recorded scope',async()=>{
 for(const [query,service,count] of [['You pick two','program:you-pick-2',11],['You pick two lunch special','program:you-pick-2',11],['Happy Hour food menu','program:happy-hour',13],['Fat Tuesdays food specials','program:fat-tuesdays',5],['Prime Rib Thursdays','program:prime-rib-thursday',2]]){
  const ui=await mount('?family=RTD&q='+encodeURIComponent(query));try{await until(()=>!ui.$('#foodProgramQueryJump').hidden);assert.match(ui.$('#foodProgramQueryJump').textContent,new RegExp('\\('+count+' dishes\\)'));ui.click('#foodProgramQueryJump');assert.equal(ui.$('#dishServiceSelect').value,service);assert.equal(ui.$('#searchInput').value,query);}finally{ui.close();}
 }
});
