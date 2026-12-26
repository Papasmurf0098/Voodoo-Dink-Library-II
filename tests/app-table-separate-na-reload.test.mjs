import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const scope='?menu=listed&strength=menu-nonalcoholic&dish=roast-chicken';
// Isolated fixture process: prior pending profile/history callbacks can otherwise
// mutate the global jsdom history of a separately mounted app.
test('same-entry reload with missing menu restores separate brief and reciprocal exact pairing target only after verified food recovery',async()=>{
 const url=scope+'&drink=abita-root-beer';
 const saved={voodoo:{selectedId:'abita-root-beer',returnId:'abita-root-beer',returnOrigin:{kind:'table-separate',dish:'roast-chicken',second:'waffles',choice:'waffles'},depth:1,profileKey:'separate-recovery-fixture',tablePairing:{primary:'roast-chicken',second:'waffles',open:true,visible:6,query:''}}};
 let offline=true;const ui=await mount(url,{initialHistory:saved,fetch:async path=>path.endsWith('food.json')&&offline?new Response('offline',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.doesNotMatch(ui.$('#profileService').textContent,/Separate option ·/);assert.equal(ui.$('[data-profile-separate-return]'),null);
  const group=ui.$('#profilePairings [data-pairing-dish="waffles"]');await until(()=>!ui.$('[data-action="retry-food"]').disabled&&!ui.$('#foodStatus').hidden);offline=false;ui.click('[data-action="retry-food"]');await until(()=>ui.$('#profileService').textContent.includes('Separate option · Chicken and Waffles'));
  assert.equal(ui.$('#profilePairings [data-pairing-dish="waffles"]'),group);const back=group.querySelector('[data-profile-separate-return="waffles"]');assert.ok(back);const jump=ui.$('.service-separate-pairing-jump');jump.click();assert.equal(ui.win.document.activeElement,group);back.click();assert.equal(ui.win.document.activeElement,jump);
  jump.dataset.profilePairing='the-elvis';jump.click();assert.equal(ui.win.document.activeElement,jump);
 }finally{ui.close();}
});
