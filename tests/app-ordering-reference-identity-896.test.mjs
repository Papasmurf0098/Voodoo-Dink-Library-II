import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
test('ordering reference practice uses stable named identities and the exact same source metadata as lookup',()=>{
 const rows=catalog.searchBrunchStandaloneOrdering('brunch sides',''),cards=catalog.getMenuOrderingStudyCards('brunch');
 assert.deepEqual(cards.map(c=>c.id),['ordering:brunch:cheddar-waffle','ordering:brunch:multi-grain-toast','ordering:brunch:bacon','ordering:brunch:sausage','ordering:brunch:breakfast-potatoes']);
 assert.deepEqual(cards.map(c=>c.id),rows.map(r=>'ordering:brunch:'+r.id));
 for(const c of cards){assert.equal(c.sourceUrl,catalog.BRUNCH_ORDERING_REFERENCE.sourceUrl);assert.equal(c.checkedAt,catalog.BRUNCH_ORDERING_REFERENCE.checkedAt);}
 for(const c of catalog.getMenuOrderingStudyCards('kids')){assert.equal(c.sourceUrl,catalog.KIDS_MENU_REFERENCE.sourceUrl);assert.equal(c.checkedAt,catalog.KIDS_MENU_REFERENCE.checkedAt);}
});
test('visible source links, date, and published service window agree with reference metadata',async()=>{
 const ui=await mount();try{ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');ui.click('[data-action="dish-kids-menu"]');const kids=ui.$('#dishKidsMenu');assert.equal(kids.querySelector('a').href,catalog.KIDS_MENU_REFERENCE.sourceUrl);assert.ok(kids.querySelector('a').textContent.includes(catalog.KIDS_MENU_REFERENCE.checkedAt));
 ui.click('[data-action="dish-brunch-standalone"]');const brunch=ui.$('#dishBrunchStandalone');assert.equal(brunch.querySelector('a').href,catalog.BRUNCH_ORDERING_REFERENCE.sourceUrl);assert.ok(brunch.querySelector('a').textContent.includes(catalog.BRUNCH_ORDERING_REFERENCE.checkedAt));assert.ok(brunch.textContent.includes(catalog.BRUNCH_ORDERING_REFERENCE.serviceWindow));
 }finally{ui.close();}
});
