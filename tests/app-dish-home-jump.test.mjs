import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const jump='#dishLookupJump';
const show=ui=>Boolean(ui.$(jump)&&!ui.$(jump).hidden);
const search=(ui,selector,value)=>{const e=ui.$(selector);e.value=value;e.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const select=(ui,selector,value)=>{const e=ui.$(selector);e.value=value;e.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('home action opens the existing dish search in one click and preserves the drink selection',async()=>{
 const ui=await mount('?family=Wine');
 try{
  assert.equal(show(ui),true);const href=ui.win.location.href,before=JSON.stringify(ui.win.localStorage),count=ui.$('#resultCount').textContent;
  ui.click(jump);await until(()=>ui.$('#dishLookupResults').children.length>0);
  assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.$(jump).getAttribute('aria-expanded'),'true');assert.equal(ui.win.document.activeElement,ui.$('#dishLookupInput'));
  assert.equal(ui.win.location.href,href);assert.equal(ui.$('#resultCount').textContent,count);assert.equal(JSON.stringify(ui.win.localStorage),before);
 }finally{ui.close();}
});
test('dish search quick entry retains its local words and service on reopen and same-entry reload',async()=>{
 let ui=await mount('');let initialHistory;
 try{
  assert.equal(show(ui),true);ui.click(jump);await until(()=>ui.$('#dishLookupResults').children.length>0);
  search(ui,'#dishLookupInput','cornbread');const service=ui.$('#dishServiceSelect');const wanted=[...service.options].find(o=>o.value&&/Lunch/i.test(o.textContent));assert.ok(wanted);select(ui,'#dishServiceSelect',wanted.value);
  const v=service.value,results=ui.$('#dishLookupResults').textContent;assert.ok(results);
  ui.click('#dishLookup summary');await until(()=>ui.$(jump).getAttribute('aria-expanded')==='false');
  ui.click(jump);await until(()=>ui.$(jump).getAttribute('aria-expanded')==='true');
  assert.equal(ui.$('#dishLookupInput').value,'cornbread');assert.equal(service.value,v);assert.equal(ui.$('#dishLookupResults').textContent,results);assert.equal(ui.win.document.activeElement,ui.$('#dishLookupInput'));
  initialHistory=ui.win.history.state;
 }finally{ui.close();}
 ui=await mount('',{initialHistory});try{assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.$('#dishLookupInput').value,'cornbread');assert.equal(ui.$(jump).getAttribute('aria-expanded'),'true');}finally{ui.close();}
});
test('quick dish search waits for optional food before advertising access',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve;});
 const ui=await mount('',{fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(show(ui),false);finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$('#dishLookup').hidden);
  assert.equal(show(ui),true);ui.click(jump);await until(()=>ui.$('#dishLookupResults').children.length>0);
  assert.equal(ui.win.document.activeElement,ui.$('#dishLookupInput'));
 }finally{ui.close();}
});
test('pending main search blocks stale entry and active study hides it without ending practice',async()=>{
 const ui=await mount('?family=Wine');
 try{
  assert.equal(show(ui),true);search(ui,'#searchInput','NoSuchDrink');assert.equal(ui.$(jump).disabled,true);
  ui.$(jump).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$('#dishLookup').open,false);
  await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(ui.$(jump).disabled,false);
  search(ui,'#searchInput','');await until(()=>ui.$('#resultCount').textContent==='36 profiles');ui.click('[data-action="study-start"]');assert.equal(show(ui),false);
  ui.$(jump).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$('#studyPanel').hidden,false);assert.equal(ui.$('#dishLookup').open,false);
  ui.click('[data-action="study-exit"]');assert.equal(show(ui),true);
 }finally{ui.close();}
});
test('home entry actions use relative text, wrapping and full-size targets',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 for(const selector of ['.tray-browse','.tray-dish-jump']){
  const rule=css.slice(css.indexOf(selector+' {')).split('}')[0];assert.ok(css.includes(selector+' {'),selector);
  assert.match(rule,/font-size:\s*\.8125rem/);assert.match(rule,/min-height:\s*(44|48)px/);assert.match(rule,/max-width:\s*100%/);assert.match(rule,/overflow-wrap:\s*anywhere/);
 }
});
