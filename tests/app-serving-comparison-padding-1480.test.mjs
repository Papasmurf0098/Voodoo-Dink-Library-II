import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
test('serving comparison has compact, scope-specific spacing at narrow widths without reducing text or source targets',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 assert.match(css,/#dishNamedPriceReference\.serving-comparison-reference\s*\{[^}]*padding-inline:\s*clamp\(5px,\s*1\.5vw,\s*12px\)/);
 assert.match(css,/\.serving-comparison-card\s*\{[^}]*padding:\s*clamp\(6px,\s*2\.5vw,\s*10px\)/);
 assert.match(css,/\.serving-comparison-card h4\s*\{[^}]*font-size:\s*1rem/);
 assert.match(css,/#dishNamedPriceReference a\s*\{[^}]*min-height:\s*44px/);
 assert.match(css,/\.serving-comparison-grid\s*\{[^}]*minmax\(min\(100%,\s*16rem\),\s*1fr\)/);
});
test('comparison-specific panel class applies only to two scoped source cards, leaves distinct dates and source links and clears when moving to a single portion',async()=>{
 const q='Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk',u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');
  assert.ok(p.classList.contains('serving-comparison-reference'));assert.equal(p.querySelectorAll('.serving-comparison-card').length,2);
  assert.match(p.textContent,/38 oz.*2026-12-28.*cut size.*not restated.*2026-12-26/is);
  assert.equal(p.querySelectorAll('a').length,2);assert.match(p.querySelector('.serving-comparison-scope').textContent,/not a comparison of actual served amounts.*serving equivalence.*value/i);
  u.click('#foodProgramQueryReturn');const field=u.$('#searchInput');field.value='How many ounces is Cajun Ribeye?';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  await until(()=>u.$('#foodProgramQueryJump').textContent.includes('16 oz'));u.click('#foodProgramQueryJump');
  assert.equal(p.classList.contains('serving-comparison-reference'),false);assert.equal(p.querySelectorAll('.serving-comparison-card').length,0);assert.match(p.textContent,/16 oz bone-in/);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');
 }finally{u.close();}
});
