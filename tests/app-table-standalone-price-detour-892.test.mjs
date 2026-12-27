import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const field='#tablePairingSearch',select='#tablePairingSelect',jump='[data-action="table-ordering-reference"]';
const q=(ui,value)=>{const i=ui.$(field);i.value=value;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('when a second-dish budget matches only standalone brunch sides, offer an explicit separate price-reference detour without inventing a pair',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
 ui.click('#tablePairing summary');await until(()=>ui.$(select).options.length>1);const s=ui.$(select);s.value='gumbo';s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));const href=ui.win.location.href;
 q(ui,'$6');assert.match(ui.$('#tablePairingSearchCount').textContent,/0 matching dishes.*current choice retained/);assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/1 separate.*Brunch side price/i);assert.equal(s.value,'gumbo');
 ui.click(jump);await until(()=>!ui.$('#dishBrunchStandalone').hidden);assert.deepEqual([...ui.$('#dishBrunchStandaloneRows').children].map(x=>x.textContent),['Multi-grain Toast · $6']);assert.equal(ui.$('#dishServiceSelect').value,'Brunch');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(s.value,'gumbo');assert.equal(ui.$(field).value,'$6');assert.equal(ui.win.location.href,href);
 q(ui,'$8-7');assert.equal(ui.$(jump).hidden,true);q(ui,'$15.99');assert.equal(ui.$(jump).hidden,true);
 }finally{ui.close();}
});
