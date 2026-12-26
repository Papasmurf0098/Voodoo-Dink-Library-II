import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
const dish='#dishHappyHourRates',bev='#beverageHappyHourRates';
const choose=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const query=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const rows=panel=>[...panel.querySelectorAll('dl > div')].map(n=>[n.querySelector('dt').textContent,n.querySelector('dd').textContent]);
const exact=[
 ['Featured spirits (mixers listed)','$7.50 each'],
 ['Named Happy Hour cocktails','$8.50 each'],
 ['Named Happy Hour Old Fashioneds','$9.50 each'],
 ['Standard bar bites','$9.99'],
 ['Draft beers','$5'],
 ['House wines','$7'],
 ['Bourbon and whiskey group','Half off'],
];
test('dated official rate reference has seven exact categories and separated exceptions',()=>{
 const r=catalog.HAPPY_HOUR_RATE_REFERENCE;assert.ok(r);assert.equal(r.checkedAt,'2026-12-26');assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');assert.deepEqual(r.rows,exact);
 assert.match(r.window,/bar only.*Mon–Fri open–7 PM.*Mon–Thu 10 PM–close/i);
 assert.match(r.exceptions,/Garden District Ceviche.*\$12.*wings.*\$1\.30.*minimum.*3/i);
 assert.match(r.exceptions,/raw.*\$1\.55.*wood.fired.*\$2\.30.*fried.*\$2\.10.*4–7 PM/i);
 assert.match(r.scope,/published.*confirm.*prices.*eligibility/i);
 const ledger=JSON.parse(readFileSync(new URL('audits/happy-hour-rate-reference-2026-12-26.json',root),'utf8'));assert.deepEqual(ledger.rows,r.rows);assert.equal(ledger.window,r.window);assert.equal(ledger.exceptions,r.exceptions);assert.equal(ledger.sourceUrl,r.sourceUrl);assert.equal(ledger.checkedAt,r.checkedAt);
});
test('dish lookup exposes the shared chart only in recorded Happy Hour scopes without changing the public selection',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  const panel=ui.$(dish);assert.ok(panel);assert.equal(panel.hidden,true);const route=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  choose(ui,'#dishServiceSelect','program:happy-hour');assert.equal(panel.hidden,false);assert.equal(panel.open,false);assert.match(ui.$('#dishLookupCount').textContent,/13 dishes/);
  ui.click(dish+' summary');assert.deepEqual(rows(panel),exact);assert.match(panel.textContent,/2026-12-26.*confirm/is);assert.equal(panel.querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');
  query(ui,'#dishLookupInput','oysters');assert.equal(panel.open,true);assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);
  choose(ui,'#dishServiceSelect','program:happy-hour-oysters');assert.equal(panel.hidden,false);
  choose(ui,'#dishServiceSelect','program:you-pick-2');assert.equal(panel.hidden,true);assert.equal(panel.open,false);assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),storage);
 }finally{ui.close();}
});
test('beverage Happy Hour section shares the exact chart without changing the eight named profiles',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour');try{
  ui.click('#filterToggle');const panel=ui.$(bev);assert.ok(panel);assert.equal(panel.hidden,false);assert.equal(panel.open,false);assert.equal(ui.$('#resultCount').textContent,'8 profiles');
  ui.click(bev+' summary');assert.equal(panel.open,true);assert.deepEqual(rows(panel),exact);const route=ui.win.location.href;
  query(ui,'#searchInput','Hurricane');await until(()=>ui.$('#resultCount').textContent==='1 profile');assert.equal(panel.open,true);assert.deepEqual(rows(panel),exact);
  choose(ui,'#menuSectionSelect','brunch');assert.equal(panel.hidden,true);assert.equal(panel.open,false);assert.notEqual(ui.win.location.href,route);
 }finally{ui.close();}
});
test('native price chart uses relative text, wrap-safe cells and full summary target',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 const rule=css.match(/\.happy-hour-rate-reference summary\s*\{([^}]+)\}/)?.[1];assert.ok(rule);assert.match(rule,/min-height:\s*44px/);assert.match(rule,/font-size:\s*\.875rem/);assert.match(rule,/overflow-wrap:\s*anywhere/);
 assert.match(css,/\.happy-hour-rate-reference dl > div\s*\{[^}]*flex-wrap:\s*wrap/);
});
