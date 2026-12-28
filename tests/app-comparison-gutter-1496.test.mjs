import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
test('two-source comparison alone receives narrow gutter recovery and keeps regular controls untouched',async()=>{
 for(const q of ['Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk','Compare prices of Filet at dinner and Avocado Toast at brunch']){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
   const panel=u.$('#dishNamedPriceReference'),finder=panel.closest('.pairing-finder');
   assert.equal(finder.classList.contains('has-scoped-comparison'),false);
   await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
   assert.equal(finder.classList.contains('has-scoped-comparison'),true);
   assert.equal(panel.querySelectorAll('.serving-comparison-card').length,2);assert.equal(panel.querySelectorAll('a').length,2);
   const field=u.$('#searchInput');field.value='How many ounces is Filet at dinner?';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
   await until(()=>u.$('#foodProgramQueryJump').textContent.includes('8 oz'));u.click('#foodProgramQueryJump');
   assert.equal(finder.classList.contains('has-scoped-comparison'),false);assert.equal(panel.classList.contains('serving-comparison-reference'),false);
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.match(panel.textContent,/8 oz.*Dinner regular/is);
  }finally{u.close();}
 }
});
test('mobile gutter recovery is scoped to visible comparisons, changes only spacing and preserves source targets and root text scaling',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 const block=/@media \(max-width: 400px\)\s*\{\s*\.pairing-finder\.has-scoped-comparison\s*\{[^}]*\}\s*#dishNamedPriceReference\.serving-comparison-reference:not\(\[hidden\]\)\s*\{[^}]*\}\s*\}/.exec(css)?.[0];
 assert.ok(block);assert.match(block,/padding-inline:\s*8px/);assert.match(block,/margin-inline:\s*-3px/);
 assert.doesNotMatch(block,/font-size|line-height|overflow|transform|min-height|height:/);
 assert.match(css,/#dishNamedPriceReference a\s*\{[^}]*min-height:\s*44px/);
 assert.match(css,/\.serving-comparison-card h4\s*\{[^}]*font-size:\s*1rem/);
});
