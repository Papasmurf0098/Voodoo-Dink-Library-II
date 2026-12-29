import test from 'node:test';import assert from 'node:assert/strict';import {mount,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
test('service headings surface exact menu qualifiers without extra controls or claims of current stock',async()=>{
 for(const [id,label,kind] of [['eagle-rare-10-year','Menu listed · limited','limited'],['wl-weller-special-reserve','Menu listed · while supplies last','supplies-last'],['monkey-shoulder','Menu listed',null],['pappy-flight','Menu listed',null],['the-grinch','Seasonal menu listing',null],['plymouth-gin','Historical reference',null]]){
  const u=await mount('?drink='+id);try{const status=u.$('#profileService .service-menu-status');assert.equal(status.textContent,label,id);const n=u.$('[data-menu-availability-qualifier]');if(kind){assert.equal(n.dataset.menuAvailabilityQualifier,kind);assert.match(n.textContent,/check stock/i);assert.match(n.querySelector('a').getAttribute('aria-label'),/menu availability.*2026-12-27.*opens in a new tab/i);}else assert.equal(n,null,id);}finally{u.close();}
 }
});
test('named generic and historical menu sources have distinct dated accessible names; wrapping styles protect small screens',async()=>{
 for(const [name,date] of [['Monkey Shoulder','2026-12-29'],['Plymouth Gin','2026-09-06']]){
  const u=await mount('?q='+encodeURIComponent('Is '+name+' available?'));try{u.click('#drinkQuestionJump');const link=u.$('#profileMenuAvailability a');assert.ok(link);if(name==='Monkey Shoulder')assert.match(u.$('#profileMenuAvailability').textContent,/original catalog checked 2026-09-06/);assert.match(link.getAttribute('aria-label'),new RegExp('menu (?:listing|reference).*'+date+'.*opens in a new tab','i'));}finally{u.close();}
 }
 const css=readFileSync(new URL('styles.css',root),'utf8');assert.match(css,/\.service-menu-status[^{}]*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);assert.match(css,/\.profile-scroll \.training-source-link[^{}]*\{[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);
});

test('availability roster source has a distinguishable date-qualified accessible name',async()=>{const u=await mount('?q='+encodeURIComponent('Menu availability qualifiers'));try{const link=u.$('#drinkAvailabilityLookupScope a');assert.equal(link.getAttribute('href'),'https://voodoobayou.com/menu/');assert.match(link.getAttribute('aria-label'),/menu availability roster.*2026-12-27.*opens in a new tab/i);}finally{u.close();}});
