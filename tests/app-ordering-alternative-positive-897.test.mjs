import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const alt='#orderingReferenceAlternative',jump=alt+' [data-action="open-menu-ordering-reference"]';
test('an explicit menu reference is also available alongside a legitimate drink match, with the drink result preserved',async()=>{
 const ui=await mount('?family=Wine&q=brunch%20toast');try{
 assert.match(ui.$('#resultCount').textContent,/1 profile/);assert.ok(ui.$('[data-drink-id="laurent-perrier-brut-champagne"]'));assert.equal(ui.$(alt).hidden,false);assert.match(ui.$(jump).textContent,/Brunch sides/);
 const url=ui.win.location.href;ui.click(jump);await until(()=>!ui.$('#dishBrunchStandalone').hidden);assert.match(ui.$('#dishBrunchStandalone').textContent,/Multi-grain Toast · \$6/);assert.equal(ui.win.location.href,url);assert.match(ui.$('#resultCount').textContent,/1 profile/);
 const field=ui.$('#searchInput');field.value='';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(alt).hidden,true);await until(()=>!ui.$('#dishLookupJump').disabled);assert.equal(ui.$(alt).hidden,true);
 }finally{ui.close();}
});
test('the alternate appears only for actual named menu references, not ordinary or numeric drink search',async()=>{
 for(const query of ['toast','brunch steak','$7-12','vanilla']){const ui=await mount('?q='+encodeURIComponent(query));try{assert.equal(ui.$(alt).hidden,true,query);}finally{ui.close();}}
});
