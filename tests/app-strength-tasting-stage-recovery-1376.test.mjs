import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
import{normalizeCatalog,filterCatalog,parseLibraryStrengthQuery,changeStrengthTastingStageQuery}from'../js/catalog.js';
const q='Which bourbons under 100 proof have coffee on the palate?',target='Which bourbons under 100 proof have coffee in the aroma?',alternative='[data-action="change-strength-tasting-stage"][data-stage="Aroma"]',back='#strengthTastingRecoveryReturn';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),base={family:'Whiskey',category:'All',scope:'all',confidence:'All',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'listed'};
test('alternate primary stage changes only stage, not numeric limit, subject, exact affirmative words or any library filters',()=>{
 const parsed=parseLibraryStrengthQuery(q);assert.equal(changeStrengthTastingStageQuery(parsed,'Aroma'),target);assert.equal(changeStrengthTastingStageQuery(parsed,'Palate'),'');assert.equal(changeStrengthTastingStageQuery(parsed,'Additional'),'');
 assert.deepEqual(filterCatalog(entries,{...base,query:q}),[]);const matches=filterCatalog(entries,{...base,query:target});assert.equal(matches.length,1);assert.ok(matches[0].strength.proof<100);assert.equal(matches[0].category,'Bourbon');
});
test('empty exact question shows only actual other-stage counts; clicking and restoring the stage retains exact original proof limit and filters',async()=>{
 const u=await mount('?family=Whiskey&menu=listed&q='+encodeURIComponent(q));try{const origin=u.win.location.href;assert.equal(u.$('#resultCount').textContent,'0 profiles');assert.match(u.$(alternative).textContent,/Aroma.*\(1\)/);assert.equal(u.win.document.querySelectorAll('[data-action="change-strength-tasting-stage"]').length,1);
 u.click(alternative);assert.equal(u.$('#resultCount').textContent,'1 profile');assert.equal(u.$('#searchInput').value,target);assert.match(u.$('#strengthSortNote').textContent,/under 100 proof.*Aroma/i);assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/Aroma.*numeric.*unchanged/i);assert.match(u.$(back).textContent,/Restore original tasting stage/i);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');
 const landing=u.win.location.href,good=structuredClone(u.win.history.state),bad=structuredClone(good);bad.voodoo.strengthTastingRecoveryReturn.stage='Finish';u.win.history.replaceState(bad,'',landing);u.$(back).click();assert.equal(u.win.location.href,landing);u.win.history.replaceState(good,'',landing);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(alternative));assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('numeric recovery remains independent and no other-stage action is shown for invalid or disjoint scope',async()=>{
 const u=await mount('?family=Wine&q='+encodeURIComponent(q));try{assert.equal(u.win.document.querySelectorAll('[data-action="change-strength-tasting-stage"]').length,0);}finally{u.close();}
});
