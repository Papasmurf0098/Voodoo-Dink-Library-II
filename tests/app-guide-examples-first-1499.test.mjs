import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,root} from './app-fixture.mjs';
test('food and pairing question examples precede optional full source guidance without changing any runnable example',async()=>{
 const u=await mount('?family=Wine');try{
  u.click('#searchQuestionHelp summary');const help=u.$('#searchQuestionHelp'),groups=help.querySelectorAll('.search-question-group');
  for(const [i,pattern] of [[0,/Special and combination portions stay separate.*without borrowing another meal or special/is],[1,/Separate options retain both criteria.*Restore the original scope/is]]){
   const g=groups[i],examples=g.querySelector('.search-question-examples'),fold=g.querySelector('.search-question-explanation');
   assert.ok(fold);assert.equal(fold.open,false);assert.equal(examples.nextElementSibling,fold);
   assert.ok(examples.querySelector('[data-action="search-question-example"]'));assert.match(fold.textContent,pattern);
   assert.match(g.querySelector('.search-question-brief').textContent,/not.*allergen|not.*venue/is);
   fold.querySelector('summary').click();assert.equal(fold.open,true);fold.querySelector('summary').click();assert.equal(fold.open,false);
  }
  const all=[...help.querySelectorAll('[data-action="search-question-example"]')];assert.equal(all.length,76);assert.equal(new Set(all.map(b=>b.dataset.example)).size,76);
  const button=groups[0].querySelector('[data-action="search-question-example"]'),query=button.textContent;
  button.click();assert.equal(help.open,false);assert.equal(u.$('#searchInput').value,query);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
 }finally{u.close();}
});
test('native explanation disclosure uses existing full-sized wrap-safe summary styles and no reduced text',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 assert.match(css,/\.search-question-help summary, \.search-question-help button\s*\{[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.search-question-explanation\s*\{[^}]*min-width:\s*0/);
 assert.doesNotMatch(css,/\.search-question-explanation[^}]*font-size:\s*(?:0?[.]\d+rem|\d+px)/);
});
