import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {SCENARIOS} from './browser/layout-probe.mjs';
const scenarios=[
 ['regular-serving-question','How many ounces is Cajun Ribeye?',/16 oz bone-in.*2026-12-28/is],
 ['regular-serving-price','How much is Cajun Tomahawk?',/\$125\.99.*\$149\.99.*38 oz/is],
 ['regular-serving-gap','How many pieces is Filet?',/No recorded regular portion/is]
];
test('fixed named serving scenarios preserve prior dish and filters, exact source scope, explicit gap and reciprocal focus',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8'),probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(html,/layout-probe\.mjs\?v=71/);assert.match(probe,/regularServingAnswerAccess/);assert.match(probe,/regularServingSourceAccess/);assert.match(probe,/regularServingReturnAccess/);
 for(const [id,q,answer] of scenarios){
  assert.ok(SCENARIOS[id]);assert.ok(html.includes('value="'+id+'"'));const route=new URL(SCENARIOS[id],'https://example.com/library/tests/browser/layout.html');
  assert.equal(route.searchParams.get('q'),q);assert.equal(route.searchParams.get('dish'),'raw-oysters');assert.equal(route.searchParams.get('family'),'Wine');
  const u=await mount(route.search);try{await until(()=>!u.$('#foodProgramQueryJump').hidden);const before=u.win.location.href;u.click('#foodProgramQueryJump');
   const reader=u.$('#dishNamedPriceReference');assert.match(reader.textContent,answer);assert.equal(u.win.document.activeElement,reader);
   if(id.endsWith('gap'))assert.equal(reader.querySelectorAll('a').length,0);else assert.ok(reader.querySelector('a[href="https://voodoobayou.com/menu/"]'));
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,before);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});
