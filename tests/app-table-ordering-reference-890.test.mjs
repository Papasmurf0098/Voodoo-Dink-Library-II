import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const action='[data-action="table-ordering-reference"]',field='#tablePairingSearch',select='#tablePairingSelect';
const q=(ui,value)=>{const i=ui.$(field);i.value=value;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const choose=(ui,id)=>{const s=ui.$(select);s.value=id;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('second-dish ordering reference detours preserve the selected pair and private search',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
 ui.click('#tablePairing summary');await until(()=>ui.$(select).options.length>1);choose(ui,'gumbo');const url=ui.win.location.href;
 q(ui,'kids mac');assert.equal(ui.$(action).hidden,false);assert.match(ui.$(action).textContent,/Kids Menu/);assert.equal(ui.$(select).value,'gumbo');
 ui.click(action);await until(()=>!ui.$('#dishKidsMenu').hidden);assert.equal(ui.$('#dishLookupInput').value,'kids mac');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$(field).value,'kids mac');assert.equal(ui.$(select).value,'gumbo');assert.equal(ui.win.location.href,url);
 q(ui,'brunch sides');assert.match(ui.$(action).textContent,/Brunch sides/);ui.click(action);await until(()=>!ui.$('#dishBrunchStandalone').hidden);assert.equal(ui.$('#dishBrunchStandaloneRows').children.length,5);assert.equal(ui.$(select).value,'gumbo');assert.equal(ui.win.location.href,url);
 q(ui,'$9');assert.equal(ui.$(action).hidden,true);q(ui,'gumbo');assert.equal(ui.$(action).hidden,true);
 }finally{ui.close();}
});
test('table ordering controls are absent from stale or pending selection',async()=>{
 const ui=await mount('?dish=raw-oysters');try{ui.click('#tablePairing summary');await until(()=>ui.$(select).options.length>1);q(ui,'Kids Menu');assert.equal(ui.$(action).hidden,false);
 const i=ui.$('#searchInput');i.value='zzz';i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(action).hidden,true);await until(()=>!ui.$(field).disabled);assert.equal(ui.$(action).hidden,false);
 ui.click('#tablePairing summary');await until(()=>!ui.$('#tablePairing').open&&ui.$(action).hidden);assert.equal(ui.$(action).hidden,true);
 }finally{ui.close();}
});
