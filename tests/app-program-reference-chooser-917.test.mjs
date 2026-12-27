import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const wrap='#programReferenceChooser',select='#programReferenceSelect',open='#programReferenceOpen';
const choose=(ui,value)=>{const field=ui.$(select);field.value=value;field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('Refine exposes counted source programs without needing exact magic search words; opens chart and Back restores query and scope',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=riesling');try{
  ui.click('#filterToggle');assert.equal(ui.$(wrap).hidden,false);assert.equal(ui.$(open).disabled,true);
  const opts=[...ui.$(select).options].map(o=>[o.value,o.textContent]);assert.deepEqual(opts.slice(1),[['happy hour menu','Happy Hour · 6 source rows'],['daily drink specials','Daily drink specials · 6 source rows'],['bourbon bash drinks','Bourbon Bash Mondays · 3 source rows'],['fat tuesday drinks','Fat Tuesdays · 1 source row'],['brunch drink special','Brunch Special · 1 source row'],['monthly whiskey flights','Monthly whiskey flights · 1 source row'],['high noon buckets','High Noon buckets · 1 source row']]);
  const previous=ui.win.location.href; ui.click(wrap+" summary"); choose(ui,'happy hour menu');assert.equal(ui.win.location.href,previous);assert.equal(ui.$(open).disabled,false);ui.click(open);
  assert.equal(ui.$('#filterToggle').getAttribute('aria-expanded'),'false');assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,6);
  const p=new URL(ui.win.location.href).searchParams;assert.equal(p.get('q'),'happy hour menu');assert.equal(p.get('family'),'Wine');assert.equal(p.get('dish'),'raw-oysters');assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  ui.win.history.back();await until(()=>ui.win.location.href===previous);assert.equal(ui.$('#searchInput').value,'riesling');assert.equal(ui.$('#dailyDrinkReference').hidden,true);
 }finally{ui.close();}
});
test('private or reference-only corpora never advertise or accept program chooser; stale action during pending search cannot override text',async()=>{
 for(const route of ['?scope=favorites','?scope=recent','?training=1','?tasting=1']){
  const ui=await mount(route);try{ui.click('#filterToggle');assert.equal(ui.$(wrap).hidden,true,route);choose(ui,'happy hour menu');ui.$(open).click();assert.equal(ui.$('#searchInput').value,'');}finally{ui.close();}
 }
 const ui=await mount();try{ui.click('#filterToggle');ui.click(wrap+" summary");choose(ui,'fat tuesday drinks');const f=ui.$('#searchInput');f.value='Hurricane';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(open).disabled,true);ui.$(open).click();await until(()=>ui.$('#searchInput').value==='Hurricane'&&new URL(ui.win.location.href).searchParams.get('q')==='Hurricane');assert.equal(ui.$('#dailyDrinkReference').hidden,true);}finally{ui.close();}
});
test('program chooser keeps its native disclosure, select and button full-height and shrinkable at larger text',async()=>{
 const {readFileSync}=await import('node:fs');const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/#programReferenceChooser\s*>\s*summary\s*\{[^}]*display:\s*list-item[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/#programReferenceChooser\s*\{[^}]*min-width:\s*0/);
 assert.match(css,/#programReferenceOpen\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/#programReferenceSelect\s*\{[^}]*min-height:\s*44px/);
});
test('program discovery is unavailable while group recall is active and restored on pause',async()=>{
 const ui=await mount('?q=happy%20hour%20menu');try{
  ui.click('[data-action="study-start-price"]');assert.equal(ui.$(wrap).hidden,true);
  ui.click('#filterToggle');choose(ui,'fat tuesday drinks');ui.$(open).click();assert.match(ui.$('#studyTitle').textContent,/group rate/i);assert.equal(ui.$('#searchInput').value,'happy hour menu');
  ui.click('[data-action="study-exit"]');assert.equal(ui.$(wrap).hidden,false);assert.equal(ui.$('#dailyDrinkReference').hidden,false);
 }finally{ui.close();}
});
