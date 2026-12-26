import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const primary='.service-primary-pairing-jump';
const back='[data-profile-primary-return]';
const focus=ui=>ui.win.document.activeElement;
test('exact live selected dish jumps from service brief to its full pairing and back without changing route',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine&drink=santa-margherita');
 try{
  const jump=ui.$(primary),target=ui.$('#profilePairings [data-pairing-dish="raw-oysters"]');
  assert.ok(jump,'exact selected dish action');assert.ok(target);const url=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  assert.equal(jump.dataset.profilePairing,'raw-oysters');
  jump.click();assert.equal(focus(ui),target);
  assert.ok(target.querySelector(back));target.querySelector(back).click();assert.equal(focus(ui),jump);
  assert.equal(ui.win.location.href,url);assert.equal(JSON.stringify(ui.win.localStorage),storage);
 }finally{ui.close();}
});
test('primary and secondary service actions target their own group in a shared profile and preserve original table context',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const sel=ui.$('#tablePairingSelect');sel.value='oysters-rockefeller';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  ui.click('.table-pairing-open[data-drink-id="santa-margherita"]');
  assert.ok(ui.$(primary),'first dish');const secondary=ui.$('.service-secondary-pairing [data-profile-pairing="oysters-rockefeller"]');assert.ok(secondary);
  ui.click(primary);assert.equal(focus(ui).dataset.pairingDish,'raw-oysters');
  ui.click(back);assert.equal(focus(ui),ui.$(primary));
  secondary.click();assert.equal(focus(ui).dataset.pairingDish,'oysters-rockefeller');
  assert.equal(focus(ui).querySelector(back),null);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');
 }finally{ui.close();}
});
test('no exact selected pairing and legacy replacement profiles do not advertise a selected-dish shortcut',async()=>{
 for(const url of ['?drink=santa-margherita','?dish=raw-oysters&drink=1792-small-batch','?dish=mac&drink=funky-buddha-hop-gun']){
  const ui=await mount(url);
  try{assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'false',url);assert.equal(ui.$(primary),null,url);assert.equal(ui.$(back),null,url);if(url.includes('dish=mac'))assert.match(ui.$('.legacy-dish-note').textContent,/Stuffed Mac.*Corn Ribs/is);}
  finally{ui.close();}
 }
});
test('a changed primary target or return cannot substitute a different exact dish group',async()=>{
 const ui=await mount('?dish=raw-oysters&drink=santa-margherita');
 try{
  const jump=ui.$(primary);assert.ok(jump);jump.focus();jump.dataset.profilePairing='oysters-rockefeller';jump.click();assert.equal(focus(ui),jump);
  jump.dataset.profilePairing='raw-oysters';jump.click();const target=focus(ui);assert.equal(target.dataset.pairingDish,'raw-oysters');
  const returnButton=target.querySelector(back);returnButton.dataset.profilePrimaryReturn='oysters-rockefeller';returnButton.focus();returnButton.click();assert.equal(focus(ui),returnButton);
 }finally{ui.close();}
});
test('unresolved reference retains conditional service wording and exact recorded pairing details',async()=>{
 const ui=await mount('?dish=gator&drink=red-bull');
 try{
  const card=ui.$('.service-pairings');assert.ok(card);assert.match(card.textContent,/confirm.*reference|confirm.*recipe/i);
  const jump=card.querySelector(primary);assert.ok(jump);assert.match(jump.textContent,/pairing details/i);jump.click();
  const target=focus(ui);assert.equal(target.dataset.pairingDish,'gator');assert.ok(target.querySelector('.pairing-caution, .pairing-editorial-evidence'));
 }finally{ui.close();}
});

test('optional food arrival exposes the exact primary navigation only after the dish resolves',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve;});
 const ui=await mount('?dish=raw-oysters&drink=santa-margherita',{fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'false');assert.equal(ui.$(primary),null);
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
  await until(()=>Boolean(ui.$(primary)));assert.equal(ui.$(primary).dataset.profilePairing,'raw-oysters');
  ui.click(primary);assert.equal(focus(ui).dataset.pairingDish,'raw-oysters');
 }finally{ui.close();}
});
