import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
function submit(u,q){const field=u.$('#searchInput');field.value=q;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('quoted independent stage words remove pineapple-only matches while ordinary search and source scope remain',async()=>{
 const u=await mount('?family=Whiskey&tasting=1&tastingStage=Additional%20palate%20%2F%20texture&q=%22pine%22');try{
 assert.equal(u.$('#resultCount').textContent,'1 profile');assert.match(u.$('#tastingSearchNote').textContent,/Exact words in separate review notes.*not verified venue taste/i);assert.match(u.$('#catalogDeck').textContent,/Not confirmation of venue taste/i);assert.doesNotMatch(u.$('#catalogDeck').textContent,/Compass Box Peat Monster|Ichiro|Buffalo Trace straight rye/);
 submit(u,'pine');assert.equal(u.$('#resultCount').textContent,'4 profiles');assert.match(u.$('#catalogDeck').textContent,/Compass Box Peat Monster/);assert.match(u.$('#tastingSearchNote').textContent,/body, bodied and weight/i);
 }finally{u.close();}
});
test('quoted primary query prospective additional count equals resulting exact review corpus',async()=>{
 const u=await mount('?family=Whiskey&tasting=1&tastingStage=Palate&q=%22pine%22');try{const count=Number(/\((\d+)\)/.exec(u.$('#additionalTastingLabel').textContent)?.[1]);assert.ok(count>=1);const select=u.$('#tastingStageSelect');select.value='Additional references';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$('#resultCount').textContent,count+' profile'+(count===1?'':'s'));assert.equal(u.$('#searchInput').value,'"pine"');}finally{u.close();}
});
test('exact quoted body words do not inherit body/bodied/weight aliases from independent text',async()=>{
 const {readFileSync}=await import('node:fs'),{root}=await import('./app-fixture.mjs'),{normalizeCatalog,filterCatalog,tastingMatchLines}=await import('../js/catalog.js');
 const all=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),entry=all.find(e=>e.id==='whistlepig-piggyback-6-year-rye');
 const scope={family:'Whiskey',category:'All',scope:'all',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true,tastingStage:'Additional palate / texture'};
 assert.ok(filterCatalog(all,{...scope,query:'full body'}).some(e=>e.id===entry.id));
 assert.ok(!filterCatalog(all,{...scope,query:'"full body"'}).some(e=>e.id===entry.id));
 assert.ok(filterCatalog(all,{...scope,query:'"full weight"'}).some(e=>e.id===entry.id));
 assert.ok(tastingMatchLines(entry,'"full weight"',scope.tastingStage).some(r=>/full weight/.test(r.line)));
});
