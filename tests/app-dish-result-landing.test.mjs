import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until} from './app-fixture.mjs';
const title='#selectedDishTitle',jump='[data-action="dish-results-jump"]';
const search=(ui,field,text)=>{const el=ui.$(field);el.value=text;el.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const choose=async(ui,query,id)=>{
 ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookupResults').children.length>0);
 search(ui,'#dishLookupInput',query);ui.click('#dishLookupResults [data-dish="'+id+'"]');
};
test('ordinary dish choice lands on visible semantic selected dish title and exact result shortcut',async()=>{
 const scroll=[];const ui=await mount('',{onScrollIntoView:(id,settings)=>scroll.push({id,settings})});
 try{
  await choose(ui,'cornbread','cornbread');
  const heading=ui.$(title);assert.ok(heading);assert.equal(heading.tagName,'H2');assert.equal(heading.getAttribute('tabindex'),'-1');
  assert.equal(heading.textContent,'Famous Cornbread');assert.equal(ui.win.document.activeElement,heading);
  assert.equal(scroll.at(-1).id,'selectedDishTitle');assert.equal(scroll.at(-1).settings.block,'start');
  assert.equal(ui.$('#dishLookup').open,false);assert.equal(ui.$('#resultCount').textContent,'98 profiles');
  const button=ui.$(jump);assert.match(button.textContent,/98 matching profiles/);
  const route=ui.win.location.href;assert.equal(new URL(route).searchParams.get('dish'),'cornbread');
  ui.click(jump);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));assert.equal(scroll.at(-1).id,'resultCount');assert.equal(ui.win.location.href,route);
 }finally{ui.close();}
});
test('scoped count updates in place, named special landing is unchanged, pending query hides stale count',async()=>{
 const scroll=[];const ui=await mount('?family=Wine',{onScrollIntoView:(id,settings)=>scroll.push({id,settings})});
 try{
  await choose(ui,'Wednesday','oysters-rockefeller');
  const evidence=ui.$('#selectedDish .dish-service-evidence');assert.equal(evidence.open,true);
  assert.equal(ui.win.document.activeElement.textContent,'Wednesday oyster special');assert.equal(ui.win.document.activeElement.tagName,'H4');
  const button=ui.$(jump);assert.ok(button);assert.match(button.textContent,/2 matching profiles/);
  search(ui,'#searchInput','Santa');assert.equal(button.disabled,true);assert.doesNotMatch(button.textContent,/2 matching profiles/);
  button.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.notEqual(ui.win.document.activeElement,ui.$('#resultCount'));
  await until(()=>!button.disabled&&ui.$('#resultCount').textContent==='1 profile');
  assert.equal(ui.$(jump),button);assert.equal(ui.$('#selectedDish .dish-service-evidence'),evidence);assert.equal(evidence.open,true);
  assert.match(button.textContent,/1 matching profile\b/);
  ui.click(jump);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  const route=new URL(ui.win.location.href);assert.equal(route.searchParams.get('family'),'Wine');assert.equal(route.searchParams.get('q'),'Santa');
 }finally{ui.close();}
});
test('no-match selection goes to existing recovery and active study cannot activate dish jump',async()=>{
 const ui=await mount('?family=Wine');
 try{
  await choose(ui,'braised green beans','braised-green-beans');const button=ui.$(jump);assert.ok(button);
  assert.match(button.textContent,/no.match options/i);assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  ui.click(jump);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));assert.ok(ui.$('#catalogDeck .empty-state'));
  await choose(ui,'raw oysters','raw-oysters');assert.equal(button.isConnected,false);button.click();assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  const active=ui.$(jump);ui.click('[data-action="study-start"]');assert.equal(active.hidden,true);
  active.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$('#studyPanel').hidden,false);
  ui.click('[data-action="study-exit"]');assert.equal(active.hidden,false);
 }finally{ui.close();}
});
test('selected-dish result jump has relative wrap-safe text and full target height',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/#selectedDishTitle\s*\{[^}]*scroll-margin-top:\s*24px/);
 const rule=css.match(/\.dish-results-jump\s*\{([^}]+)\}/)?.[1];assert.ok(rule);assert.match(rule,/min-height:\s*44px/);assert.match(rule,/max-width:\s*100%/);assert.match(rule,/font-size:\s*\.875rem/);assert.match(rule,/overflow-wrap:\s*anywhere/);
});
