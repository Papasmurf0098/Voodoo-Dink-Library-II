import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
test('ordering shortcuts are direct actions rather than nonfunctional disclosure toggles and focus the actual answer',async()=>{
 const ui=await mount('?dish=raw-oysters');try{ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
 for(const [action,id,heading] of [['dish-kids-menu','dishKidsMenu','dishKidsMenuTitle'],['dish-brunch-standalone','dishBrunchStandalone','dishBrunchStandaloneTitle']]){
  const b=ui.$('[data-action="'+action+'"]');assert.equal(b.getAttribute('aria-controls'),id);assert.equal(b.hasAttribute('aria-expanded'),false);
  ui.click('[data-action="'+action+'"]');assert.equal(ui.$('#'+id).hidden,false);assert.equal(ui.win.document.activeElement.id,heading);assert.equal(ui.$('#'+heading).getAttribute('tabindex'),'-1');
  ui.click('[data-action="'+action+'"]');assert.equal(ui.win.document.activeElement.id,heading);
 }
 assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{ui.close();}
});
