import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
test('collapsed search examples are discoverable, explicit selection submits only the example and keeps filters',async()=>{
 const ui=await mount('?family=Wine&dish=gumbo');try{
  const help=ui.$('#searchQuestionHelp');assert.equal(help.hidden,false);assert.equal(help.open,false);
  ui.click('#searchQuestionHelp summary');assert.equal(help.open,true);const button=[...help.querySelectorAll('button')].find(b=>b.textContent==='What pairs with Raw Oysters?');assert.ok(button);button.click();
  assert.equal(help.open,false);assert.equal(ui.$('#searchInput').value,'What pairs with Raw Oysters?');assert.equal(ui.$('#dishSelect').value,'gumbo');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');assert.equal(ui.$('#profileLayer').classList.contains('is-open'),false);assert.match(ui.$('#pairingQuestionJump').textContent,/3 reviewed pairings.*Raw Oysters/);assert.equal(ui.win.document.activeElement.id,'pairingQuestionJump');
 }finally{ui.close();}
});
test('examples are absent from private and constrained corpora and cannot be activated when closed or stale',async()=>{
 for(const route of ['?scope=favorites','?training=1','?ingredients=1','?tasting=1']){const ui=await mount(route);try{const help=ui.$('#searchQuestionHelp');assert.equal(help.hidden,true);help.querySelector('[data-action="search-question-example"]').click();assert.equal(ui.$('#searchInput').value,'');}finally{ui.close();}}
 const ui=await mount();try{const help=ui.$('#searchQuestionHelp'),b=help.querySelector('[data-action="search-question-example"]');b.click();assert.equal(ui.$('#searchInput').value,'');ui.click('#searchQuestionHelp summary');b.dataset.example='999';b.click();assert.equal(ui.$('#searchInput').value,'');}finally{ui.close();}
});
test('example disclosure uses wrap-safe 44px minimum controls in authored CSS',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');assert.match(css,/\.search-question-help[^{}]*\{[^}]*max-width:\s*100%/);assert.match(css,/\.search-question-help (?:summary|button)[^{}]*\{[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);
});
