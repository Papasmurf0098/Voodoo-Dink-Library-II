import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until} from './app-fixture.mjs';
const jump='#tablePairingResultsJump',back='#tablePairingResultsBack',heading='#tablePairingResultsTitle',nav='#tablePairingResultsNavigation';
const select=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const search=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const visible=(ui,selector)=>{const n=ui.$(selector);return Boolean(n&&!n.hidden&&!n.closest('[hidden]'));};
const cards=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults .table-pairing-open')];
const start=async(ui,query='',dish='cornbread')=>{
 ui.click('#tablePairingJump');await until(()=>ui.$('#tablePairingSelect').options.length>1);
 if(query)search(ui,'#tablePairingSearch',query);
 ui.$('#tablePairingSelect').focus();select(ui,'#tablePairingSelect',dish);
};
test('counted shared results jump and reciprocal second-dish return preserve exact scope and native selection',async()=>{
 const scroll=[];const ui=await mount('?dish=roast-chicken',{onScrollIntoView:(id,settings)=>scroll.push({id,settings})});
 try{
  await start(ui,'cornbread');const list=cards(ui).map(n=>n.dataset.drinkId);assert.equal(list.length,6);
  assert.match(ui.$('#tablePairingCount').textContent,/93 reviewed profiles/);assert.equal(ui.win.document.activeElement,ui.$('#tablePairingSelect'));
  assert.equal(visible(ui,jump),true);assert.equal(visible(ui,nav),true);assert.match(ui.$(jump).textContent,/93 shared profiles/);
  assert.ok(ui.$('#tablePairingSelect').compareDocumentPosition(ui.$(jump))&ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.ok(ui.$(jump).compareDocumentPosition(ui.$('#tablePairingMenuContext'))&ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.equal(ui.$(jump).getAttribute('aria-controls'),'tablePairingResultsNavigation');
  const route=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage),counts=ui.$('#resultCount').textContent;
  ui.click(jump);const title=ui.$(heading);assert.equal(title.tagName,'H3');assert.equal(title.getAttribute('tabindex'),'-1');assert.equal(ui.win.document.activeElement,title);assert.equal(scroll.at(-1).id,'tablePairingResultsTitle');assert.equal(scroll.at(-1).settings.block,'start');
  ui.click(back);assert.equal(ui.win.document.activeElement,ui.$('#tablePairingSelect'));assert.equal(scroll.at(-1).id,'tablePairingSelect');assert.equal(scroll.at(-1).settings.block,'center');
  assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),storage);assert.equal(ui.$('#resultCount').textContent,counts);
  assert.equal(ui.$('#tablePairingSearch').value,'cornbread');assert.equal(ui.$('#tablePairingSelect').value,'cornbread');assert.deepEqual(cards(ui).map(n=>n.dataset.drinkId),list);
 }finally{ui.close();}
});
test('result navigation hides when no shared evidence, closed, pending search, or active practice',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  ui.click('#tablePairingJump');await until(()=>ui.$('#tablePairingSelect').options.length>1);assert.equal(visible(ui,jump),false);
  select(ui,'#tablePairingSelect','braised-green-beans');assert.equal(visible(ui,jump),false);assert.equal(visible(ui,nav),false);
  select(ui,'#tablePairingSelect','oysters-rockefeller');assert.equal(visible(ui,jump),true);assert.match(ui.$(jump).textContent,/1 shared profile\b/);
  search(ui,'#searchInput','NoSuchDrink');assert.equal(visible(ui,jump),false);assert.equal(visible(ui,nav),false);
  ui.$(jump).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.notEqual(ui.win.document.activeElement,ui.$(heading));
  await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(visible(ui,jump),false);
  search(ui,'#searchInput','');await until(()=>visible(ui,jump));ui.click('[data-action="study-start-table-pairing"]');assert.equal(visible(ui,jump),false);assert.equal(visible(ui,nav),false);
  ui.click('[data-action="study-exit"]');assert.equal(visible(ui,jump),true);ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairing').open===false&&ui.$(jump).hidden&&ui.$(nav).hidden);assert.equal(visible(ui,jump),false);assert.equal(visible(ui,nav),false);
 }finally{ui.close();}
});
test('stale identity cannot jump into another dish pair and swap retains correct count',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  await start(ui,'','oysters-rockefeller');
  const action=ui.$(jump);assert.equal(action.dataset.primary,'raw-oysters');assert.equal(action.dataset.secondary,'oysters-rockefeller');
  action.dataset.secondary='cornbread';action.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.notEqual(ui.win.document.activeElement,ui.$(heading));
  ui.click('[data-action="table-pairing-swap"]');assert.equal(ui.$('#dishSelect').value,'oysters-rockefeller');assert.equal(ui.$('#tablePairingSelect').value,'raw-oysters');
  assert.equal(action.dataset.primary,'oysters-rockefeller');assert.equal(action.dataset.secondary,'raw-oysters');assert.match(action.textContent,/1 shared profile\b/);
  ui.click(jump);assert.equal(ui.win.document.activeElement,ui.$(heading));ui.click(back);assert.equal(ui.win.document.activeElement,ui.$('#tablePairingSelect'));
 }finally{ui.close();}
});
test('pair results controls use scoped relative wrap-safe minimum targets',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 const rule=css.match(/\.table-pairing-results-action\s*\{([^}]+)\}/)?.[1];assert.ok(rule);assert.match(rule,/min-height:\s*44px/);assert.match(rule,/max-width:\s*100%/);assert.match(rule,/font-size:\s*\.875rem/);assert.match(rule,/overflow-wrap:\s*anywhere/);
 assert.match(css,/#tablePairingResultsTitle\s*\{[^}]*scroll-margin-top:\s*24px/);
});
