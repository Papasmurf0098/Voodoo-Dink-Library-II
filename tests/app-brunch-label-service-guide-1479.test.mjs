import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {mount,until} from './app-fixture.mjs';import {SCENARIOS} from './browser/layout-probe.mjs';
test('existing menu and label-check guidance explains direct Brunch portion recall and candidate checklist scope',async()=>{
 const u=await mount('?family=Beer&strength=label-check-needed&sort=label-check-priority');try{
  u.click('#searchQuestionHelp summary');const group=u.$('#searchQuestionHelp .search-question-group');
  assert.match(group.textContent,/How many eggs in Avocado Toast\?.*Brunch.*price and detail practice/is);
  assert.match(u.$('#strengthSortNote').textContent,/Copy candidate checklist.*current matching.*without saving/is);
  assert.equal(u.$('#searchQuestionHelp').querySelectorAll('[data-action="search-question-example"]').length,72);
 }finally{u.close();}
});
test('fixed public browser fixtures reproduce exact Brunch recall detour and direct label candidate checklist without private sample data',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');assert.match(html,/layout-probe\.mjs\?v=74/);
 for(const id of ['serving-brunch-egg','label-candidate-checklist'])assert.ok(html.includes('value="'+id+'"'));
 const brunch=new URL(SCENARIOS['serving-brunch-egg'],'https://example.com/library/tests/browser/layout.html'),label=new URL(SCENARIOS['label-candidate-checklist'],'https://example.com/library/tests/browser/layout.html');
 assert.equal(brunch.searchParams.get('q'),'How many eggs in Avocado Toast?');assert.equal(brunch.searchParams.get('family'),'Wine');assert.equal(brunch.searchParams.get('dish'),'raw-oysters');
 assert.equal(label.searchParams.get('family'),'Beer');assert.equal(label.searchParams.get('strength'),'label-check-needed');assert.equal(label.searchParams.get('sort'),'label-check-priority');
 const u=await mount(brunch.search);try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.equal(u.$('#dishServiceSelect').value,'Brunch');assert.equal(u.$('#dishDetailsStudyStart').hidden,false);assert.match(u.$('#dishNamedPriceReference').textContent,/2 poached eggs.*Brunch regular/is);}finally{u.close();}
 const v=await mount(label.search);try{v.click('[data-action="show-label-checklist"]');assert.equal(v.$('#labelChecklistText').readOnly,true);assert.equal((v.$('#labelChecklistText').value.match(/Observed label/g)||[]).length,4);assert.equal(v.win.document.activeElement,v.$('#labelChecklistText'));v.click('[data-action="hide-label-checklist"]');assert.equal(v.$('#labelChecklistText').value,'');assert.equal(v.win.document.activeElement,v.$('[data-action="show-label-checklist"]'));}finally{v.close();}
});
