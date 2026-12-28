import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount} from './app-fixture.mjs';
import {SCENARIOS} from './browser/layout-probe.mjs';

test('public identity shortlist fixture reproduces the exact Wine lens and copy-safe manual text while retaining filters',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');
 assert.ok(html.includes('value="label-identity-checklist"'));
 const route=new URL(SCENARIOS['label-identity-checklist'],'https://example.com/library/tests/browser/layout.html');
 assert.equal(route.searchParams.get('family'),'Wine');
 assert.equal(route.searchParams.get('strength'),'label-check-needed');
 assert.equal(route.searchParams.get('sort'),'label-check-priority');
 const u=await mount(route.search);
 try {
  const original=u.win.location.search;
  assert.match(u.$('#strengthSortNote').textContent,/Identity checks only.*exact identity or expression/i);
  assert.match(u.$('#labelScopeShortcut').textContent,/\(3\)/);
  u.click('#labelScopeShortcut');
  assert.equal(u.$('#resultCount').textContent,'3 profiles');
  assert.equal(u.$('#strengthScopeSelect').value,'label-identity-needed');
  u.click('[data-action="show-label-checklist"]');
  assert.equal(u.$('#labelChecklistText').readOnly,true);
  assert.match(u.$('#labelChecklistText').value,/Exact identity or expression unresolved only/);
  assert.equal((u.$('#labelChecklistText').value.match(/Observed label/g)||[]).length,3);
  u.click('[data-action="hide-label-checklist"]');
  assert.equal(u.$('#labelChecklistText').value,'');
  assert.equal(u.win.document.activeElement,u.$('[data-action="show-label-checklist"]'));
  u.click('#labelScopeShortcut');
  assert.equal(u.$('#resultCount').textContent,'36 profiles');
  assert.equal(u.win.location.search,original);
  assert.equal(JSON.parse(u.win.localStorage.getItem('nightcap:v2:favorites')||'[]').length,0);
 }finally{u.close();}
});
test('layout probe reports only numeric access and geometry for label scope and checklist controls',()=>{
 const probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(probe,/const labelScopeAccess=measureNameChoiceAccess\(doc,win,visible,'#labelScopeShortcut'\)/);
 assert.match(probe,/const labelChecklistControlAccess=measureNameChoiceAccess\(doc,win,visible,'#labelChecklistExport button'\)/);
 assert.match(probe,/const labelChecklistTextAccess=measureNameChoiceAccess\(doc,win,visible,'#labelChecklistText'\)/);
 assert.match(probe,/return \{ready:true,labelScopeAccess,labelChecklistControlAccess,labelChecklistTextAccess,/);
 assert.doesNotMatch(probe,/labelChecklistText['"]?\)\??\.value/);
});
