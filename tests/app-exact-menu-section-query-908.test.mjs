import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const action='#menuSectionQueryJump';
test('only exact named menu section intent is eligible, never ordinary drink names or ambiguous terms',()=>{
 for(const [q,id] of [['happy hour cocktails','happy-hour'],['after-dinner drinks','after-dinner'],['brunch cocktails','brunch'],['monday wine special','monday-wines'],['frozen cocktails','frozen'],['spirit forward cocktails','spirit-forward']])assert.equal(cat.exactMenuSectionQuery(q),id,q);
 for(const q of ['happy hour','hurricane','bubbles','$6','bourbon bash','happy hour margarita','constructor'])assert.equal(cat.exactMenuSectionQuery(q),'',q);
});
test('exact global menu-section search offers the prospective count and opens the existing section with other filters preserved',async()=>{
 const ui=await mount('?family=Cocktail&q=happy%20hour%20cocktails');try{
  assert.equal(ui.$(action).hidden,false);assert.match(ui.$(action).textContent,/Happy hour cocktails \(8\)/i);
  const original=ui.win.location.href;ui.click(action);assert.equal(ui.$('#resultCount').textContent,'8 profiles');assert.equal(ui.$('#menuSectionSelect').value,'happy-hour');assert.equal(ui.$('#searchInput').value,'');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Cocktail');assert.equal(ui.$(action).hidden,true);
  ui.win.history.back();await until(()=>ui.win.location.href===original);assert.equal(ui.$(action).hidden,false);
 }finally{ui.close();}
});
test('menu section action preserves a compatible selected dish; incompatible family and pending search never offer false count',async()=>{
 const ui=await mount('?family=Cocktail&dish=roast-chicken&q=happy%20hour%20cocktails');try{
  const button=ui.$(action);assert.equal(button.hidden,false);const expected=Number(button.textContent.match(/\((\d+)\)/)[1]);assert.ok(expected>0&&expected<8);
  ui.click(action);assert.equal(ui.$('#resultCount').textContent,expected+' profile'+(expected===1?'':'s'));assert.equal(ui.$('#dishSelect').value,'roast-chicken');
  const field=ui.$('#searchInput');field.value='after dinner drinks';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>!ui.$('#dishLookupJump').disabled);const pending=ui.$(action);
  field.value='vanilla';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(pending.hidden,true);pending.click();assert.equal(ui.$('#menuSectionSelect').value,'happy-hour');
 }finally{ui.close();}
 const no=await mount('?family=Wine&q=happy%20hour%20cocktails');try{assert.equal(no.$(action).hidden,true);}finally{no.close();}
});
