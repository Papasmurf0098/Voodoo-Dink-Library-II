import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{normalizeCatalog,filterCatalog,countTastingStageOptions,TASTING_SEARCH_SCOPES}from'../js/catalog.js';import{FILTER_DEFAULTS}from'../js/route.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8'))),shared=entries.filter(e=>['filet','pear'].every(id=>e.pairings?.restaurant?.some(p=>p.dishId===id)));
const base={...FILTER_DEFAULTS,menu:'listed',family:'Whiskey',category:'Bourbon',dish:'filet',tastingOnly:true,tastingStage:'Body',query:'"vanilla"'};
test('one counted shared scan returns the same stage choices as individual full scans across exact source and membership filters',()=>{
 assert.equal(entries.length,359);assert.equal(shared.length,21);
 const ids=shared.slice(0,6).map(e=>e.id);const states=[[base,null],[{...base,tastingStage:'Additional aroma',query:'"apple"'},null],[{...base,flavor:'Smoke'},null],[{...base,menuSection:'brunch'},null],[{...base,scope:'favorites',favorites:new Set(shared.map(e=>e.id))},new Set(ids)],[{...base,scope:'recent',recent:ids},null]];
 for(const [state,members]of states){let calls=0,visits=0;const scan=(list,s,opts)=>{calls++;visits+=list.length;return filterCatalog(list,s,opts);};const result=countTastingStageOptions(shared,state,{members,scan});assert.equal(calls,1);assert.equal(visits,21);
 const oldCount=stage=>filterCatalog(entries,{...state,tastingStage:stage},{members}).filter(e=>shared.some(row=>row.id===e.id)).length;
 assert.equal(result.currentCount,oldCount(state.tastingStage));for(const stage of TASTING_SEARCH_SCOPES)assert.equal(result.stages.get(stage)||0,oldCount(stage),stage);}
 const r=countTastingStageOptions(shared,base);assert.deepEqual(['Palate','Aroma','Body','Finish'].map(s=>r.stages.get(s)||0),[4,1,0,1]);assert.equal(r.currentCount,0);
});
test('collection counted pass matches exact body or independent alternatives under the same public filters',()=>{
 for(const state of [{...base,dish:''},{...base,dish:'',query:'"apple"',tastingStage:'Additional aroma'}, {...base,flavor:'Smoke',strengthScope:'reference-source-matched'}]){const result=countTastingStageOptions(entries,state);for(const stage of TASTING_SEARCH_SCOPES)assert.equal(result.stages.get(stage)||0,filterCatalog(entries,{...state,tastingStage:stage}).length,stage);}
});
