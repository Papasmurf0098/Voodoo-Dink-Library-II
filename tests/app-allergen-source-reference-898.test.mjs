import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const q=(ui,value)=>{const i=ui.$('#dishLookupInput');i.value=value;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('official allergen guide shortcut opens only dated venue PDF links and an explicit confirmation caveat',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');const href=ui.win.location.href;ui.click('[data-action="dish-allergen-guides"]');
 const panel=ui.$('#dishAllergenGuides');assert.equal(panel.hidden,false);assert.equal(ui.win.document.activeElement.id,'dishAllergenGuidesTitle');assert.deepEqual([...panel.querySelectorAll('a')].map(a=>a.href),['https://voodoobayou.com/wp-content/uploads/2026/08/Voodoo-Bayou-Allergy-Menu-Voodoo-Bayou-LUNCH_DINNER.pdf','https://voodoobayou.com/wp-content/uploads/2025/04/Allergy-Menu-Voodoo-Bayou-BRUNCH.pdf']);
 assert.match(panel.textContent,/2026-08-25/);assert.match(panel.textContent,/2025-04-04/);assert.match(panel.textContent,/shared.*preparation/i);assert.match(panel.textContent,/confirm.*current.*kitchen/i);assert.match(panel.textContent,/not.*allergen clearance/i);
 assert.equal(ui.$('#dishLookupResults').children.length,0);assert.equal(ui.$('#dishDetailsStudyStart').hidden,true);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,href);
 q(ui,'kids menu');assert.equal(panel.hidden,true);assert.equal(ui.$('#dishKidsMenu').hidden,false);
 q(ui,'brunch allergy menu');assert.equal(panel.hidden,false);assert.equal(panel.querySelectorAll('a').length,2);
 q(ui,'peanut');assert.equal(panel.hidden,true);q(ui,'Tasso mac');assert.equal(panel.hidden,true);
 }finally{ui.close();}
});
test('an explicit global allergy menu query opens the source references without offering a dietary filter',async()=>{
 const ui=await mount('?family=Wine&q=allergy%20menu');try{const href=ui.win.location.href;const action=ui.$('.empty-state [data-action="open-menu-ordering-reference"]');assert.ok(action);assert.match(action.textContent,/allergen guides/i);ui.click('.empty-state [data-action="open-menu-ordering-reference"]');await until(()=>!ui.$('#dishAllergenGuides').hidden);assert.equal(ui.win.location.href,href);assert.equal(ui.$('#dishLookupResults').children.length,0);}finally{ui.close();}
});
