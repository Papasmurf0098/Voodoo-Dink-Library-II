import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{SCENARIOS}from'./browser/layout-probe.mjs';
const rows=[
 ['word-stage-collection','Which bourbons have a vanilla body?','#tastingQuestionJump','[data-action="change-word-tasting-stage"][data-stage="Finish"]','10'],
 ['word-stage-single','Which bourbons have vanilla in the body and pair with Filet?','#pairingQuestionJump','[data-action="change-word-tasting-stage"][data-stage="Aroma"]','1'],
 ['word-stage-shared','Which bourbons have vanilla in the body and pair with Filet and Pear & Pecan Salad?','#pairingQuestionJump','#tableStrengthStageAroma','1'],
 ['word-stage-independent','Which bourbons have apple in independent aroma notes and pair with Filet and Pear & Pecan Salad?','#pairingQuestionJump','#tableStrengthStageAdditionalFinish','1']
];
test('fixed narrow QA routes exercise exact counted same-corpus alternatives and original stage return',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8'),probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');assert.match(html,/layout-probe\.mjs\?v=80/);assert.match(probe,/wordTastingStageAccess/);
 for(const [key,q,jump,action,count]of rows){assert.ok(SCENARIOS[key]);assert.ok(html.includes('value="'+key+'"'));const url=new URL(SCENARIOS[key],'https://example.com/library/tests/browser/layout.html');assert.equal(url.searchParams.get('q'),q);const u=await mount(url.search);try{await until(()=>!u.$(jump).hidden);u.click(jump);const prior=u.win.location.href;await until(()=>u.$(action)&&!u.$(action).hidden);assert.equal(u.$(action).dataset.count,count);u.click(action);assert.equal(u.win.document.activeElement.id,'strengthTastingRecoveryReturn');assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/same source corpus/i);u.click('#strengthTastingRecoveryReturn');await until(()=>u.win.location.href===prior);await until(()=>u.win.document.activeElement===u.$(action));}finally{u.close();}}
});
test('existing guide explains exact positive same-source alternate stages without adding more examples or silently broadening a dish pair',async()=>{
 const u=await mount('');try{u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),t=h.querySelector('#searchQuestionSubtopic1Title').parentElement.textContent,p=h.querySelectorAll('.search-question-group')[1].textContent;assert.match(t,/no exact words.*counted.*same source corpus.*keep.*words.*filters/is);assert.match(p,/two dishes.*shared.*other stage.*same words.*both dishes.*first dish only/is);assert.equal(h.querySelectorAll('[data-action="search-question-example"]').length,74);}finally{u.close();}
});
