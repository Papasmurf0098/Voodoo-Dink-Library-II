import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const jump='#foodProgramQueryJump',panel='#dishNamedPriceReference';
test('compact comparison groups source-backed regular and special portion cards, keeping separate accessible titles/links and one common scope disclaimer',async()=>{
 const u=await mount('?dish=raw-oysters&family=Wine&q='+encodeURIComponent('Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk'));try{
  await until(()=>!u.$(jump).hidden);u.click(jump);
  const grid=u.$(panel+' .serving-comparison-grid');assert.ok(grid);assert.equal(grid.getAttribute('aria-label'),'Separate recorded portion references');
  const cards=[...grid.querySelectorAll('section.serving-comparison-card')];assert.equal(cards.length,2);
  assert.match(cards[0].querySelector('h4').textContent,/Cajun Tomahawk/);assert.match(cards[0].textContent,/38 oz.*regular.*2026-12-28/is);
  assert.match(cards[1].querySelector('h4').textContent,/Thursday.*Cajun Tomahawk/);assert.match(cards[1].textContent,/cut size.*not restated.*2026-12-26/is);assert.doesNotMatch(cards[1].textContent,/38 oz|\$\d/);
  const links=cards.map(card=>card.querySelector('a'));assert.ok(links.every(a=>a.href==='https://voodoobayou.com/menu/'));
  assert.match(links[0].getAttribute('aria-label'),/Cajun Tomahawk.*regular/);assert.match(links[1].getAttribute('aria-label'),/Cajun Tomahawk.*Thursday/);
  assert.equal(u.$(panel).querySelectorAll('.serving-comparison-scope').length,1);
  assert.ok(u.$(panel).textContent.trim().replace(/\s+/g,' ').length<=420,'comparison should remain compact without dropping source or scope');
  assert.doesNotMatch(grid.textContent,/not a confirmation of (?:the )?actual served amount/i);assert.match(u.$(panel+' .serving-comparison-scope').textContent,/not a comparison of actual served amounts.*serving equivalence.*value/i);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$(jump));
 }finally{u.close();}
});
test('comparison cards use wrapping relative responsive columns and retain 44px source targets',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 assert.match(css,/\.serving-comparison-grid\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(min\(100%,\s*16rem\),\s*1fr\)\)/);
 assert.match(css,/\.serving-comparison-card\s*\{[^}]*min-width:\s*0[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/#dishNamedPriceReference a\s*\{[^}]*min-height:\s*44px/);
});
