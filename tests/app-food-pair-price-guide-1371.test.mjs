import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {SCENARIOS} from './browser/layout-probe.mjs';
test('existing guide teaches two exact recorded phrases and one-tap food price to drink pairings, keeping food price distinct',async()=>{
 const u=await mount();try{u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),group=h.querySelector('.search-question-group');
 assert.match(group.textContent,/Which lunch dishes list shrimp and chicken under \$20\?.*both exact recorded phrases.*not allergen verification/is);
 assert.match(group.textContent,/Compare dinner prices for Gumbo Ya Ya and Raw Oysters.*reviewed pairings.*keep drink filters.*food price is not a drink budget/is);
 assert.equal(h.querySelectorAll('[data-action="search-question-example"]').length,67);
 }finally{u.close();}
});
test('fixed public QA pair comparison demonstrates one reviewed pairing with an exact private second dish and reciprocal return',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8'),probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');
 const pair=SCENARIOS['food-pair-price-drinks'],joint=SCENARIOS['food-two-phrase-budget'];assert.ok(pair&&joint);
 const url=new URL(pair,'https://example.com/library/tests/browser/layout.html');assert.deepEqual([...url.searchParams.keys()].sort(),['dish','family','q']);assert.equal(url.searchParams.get('family'),'Wine');assert.equal(url.searchParams.get('dish'),'burger');
 assert.equal(url.searchParams.get('q'),'Compare dinner prices for Gumbo Ya Ya and Raw Oysters');
 assert.equal(new URL(joint,'https://example.com/library/tests/browser/layout.html').searchParams.get('q'),'Which lunch dishes list shrimp and chicken under $20?');
 assert.match(html,/layout-probe\.mjs\?v=68/);assert.match(html,/value="food-pair-price-drinks"/);assert.match(html,/value="food-two-phrase-budget"/);
 assert.match(probe,/foodPairPricePairingAccess/);assert.match(probe,/foodPairPriceReturnAccess/);
 const u=await mount(url.search);try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.match(u.$('#foodPricePairingJump').textContent,/1 shared reviewed pairing/);u.click('#foodPricePairingJump');await until(()=>!u.$('#pairingQuestionReturn').hidden);assert.equal(u.$('#tablePairingSelect').value,'raw-oysters');}finally{u.close();}
});
