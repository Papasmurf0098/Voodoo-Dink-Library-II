import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const scope='?menu=listed&strength=menu-nonalcoholic&dish=roast-chicken';
const choose=async ui=>{await until(()=>!ui.$('#tablePairing').hidden);ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairing').open&&!ui.$('#tablePairingSelect').disabled&&ui.$('#tablePairingSelect').options.length>1);const s=ui.$('#tablePairingSelect');s.value='waffles';s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));await until(()=>!ui.$('#tablePairingSeparateNonalcoholic').hidden);ui.click('#tablePairingSeparateNonalcoholic summary');};
const button=(ui,dish,id)=>ui.$('#tableSeparateOptions [data-separate-dish="'+dish+'"] [data-drink-id="'+id+'"]');
test('inspect second dish nonalcoholic choice without changing the first dish, then return to exact open option',async()=>{
 const ui=await mount(scope);try{await choose(ui);const b=button(ui,'waffles','abita-root-beer');assert.ok(b);assert.match(b.getAttribute('aria-label'),/Abita Root Beer.*Chicken and Waffles/);const route=ui.win.location.search;b.click();await until(()=>ui.$('#profileTitle')?.textContent==='Abita Root Beer');
  const service=ui.$('#profileService');assert.match(service.textContent,/Separate option · Chicken and Waffles/);assert.match(service.textContent,/not a shared pairing/i);assert.equal(ui.$('#dishSelect').value,'roast-chicken');assert.equal(ui.$('#tablePairingSelect').value,'waffles');assert.match(ui.win.location.search,/dish=roast-chicken/);
  const jump=service.querySelector('[data-profile-pairing="waffles"]');assert.ok(jump);jump.click();assert.equal(ui.win.document.activeElement.dataset.pairingDish,'waffles');
  ui.click('.profile-back');await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));await until(()=>ui.win.document.activeElement===button(ui,'waffles','abita-root-beer'));assert.equal(ui.$('#tablePairingSeparateNonalcoholic').open,true);assert.equal(ui.win.location.search,route);
 }finally{ui.close();}
});
test('first choice also shows the explicitly separate single dish and direct/shared/nested profiles cannot inherit it',async()=>{
 const ui=await mount(scope);let url;try{await choose(ui);const b=button(ui,'roast-chicken','blackberry-lemonade');assert.ok(b);b.click();await until(()=>ui.$('#profileTitle')?.textContent==='Blackberry Lemonade');assert.match(ui.$('#profileService').textContent,/Separate option · Brick Oven Roasted Chicken/);url=ui.win.location.search;
  const related=ui.$('.related-card');if(related){const id=related.dataset.drinkId;related.click();await until(()=>ui.win.history.state.voodoo.selectedId===id);assert.doesNotMatch(ui.$('#profileService').textContent,/Separate option ·/);}
 }finally{ui.close();}
 const shared=await mount(url);try{assert.doesNotMatch(shared.$('#profileService').textContent,/Separate option ·/);}finally{shared.close();}
});
test('stale separate control during a pending filter change never opens a profile or a false match',async()=>{
 const ui=await mount(scope);try{await choose(ui);const b=button(ui,'waffles','abita-root-beer');assert.ok(b);const input=ui.$('#searchInput');input.value='iced tea';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));b.click();assert.equal(ui.$('#profileLayer').classList.contains('is-open'),false);assert.equal(ui.$('#tablePairingSeparateNonalcoholic').hidden,true);}finally{ui.close();}
});
