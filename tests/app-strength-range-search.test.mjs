import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{normalizeCatalog,filterCatalog,strengthScope,searchComparison}from'../js/catalog.js';
import{mount,until,root}from'./app-fixture.mjs';
const es=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),base={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const ids=rows=>rows.map(e=>e.id).sort();
test('isolated inclusive proof and ABV ranges use exact recorded numeric product values, not an incidental range mention',()=>{
 for(const [query,field,min,max,count] of [['90-100 proof','proof',90,100,89],['90 to 100 proof','proof',90,100,89],['40–45% ABV','abv',40,45,117],['40%–45% ABV','abv',40,45,117],['0-5% ABV','abv',0,5,7]]){
  const expected=es.filter(e=>strengthScope(e.strength)==='reference'&&Number.isFinite(e.strength[field])&&e.strength[field]>=min&&e.strength[field]<=max);
  assert.equal(expected.length,count,query);assert.deepEqual(ids(filterCatalog(es,{...base,query})),ids(expected),query);
 }
 assert.deepEqual(filterCatalog(es,{...base,query:'100-90 proof'}),[]);
 assert.deepEqual(filterCatalog(es,{...base,query:'40-105% ABV'}),[]);
 assert.ok(!filterCatalog(es,{...base,query:'0-5% ABV'}).some(e=>strengthScope(e.strength)==='menu-nonalcoholic'));
 assert.deepEqual(filterCatalog(es,{...base,query:'90-100 proof',trainingOnly:true}),[]);
 const origin='evan-williams-bottled-in-bond-100-proof';
 assert.equal(searchComparison(es,origin,'90-100 proof').length,88);
 assert.deepEqual(ids(searchComparison(es,origin,'90-100 proof')),ids(filterCatalog(es,{...base,query:'90-100 proof'}).filter(e=>e.id!==origin)));
});
test('numeric range preserves dish and strength evidence restrictions and predicts exact native counts',()=>{
 const state={...base,family:'Whiskey',dish:'roast-chicken',query:'90-100 proof',strengthScope:'reference-over-40'};
 const counts={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map()};
 const matches=filterCatalog(es,state,{navigationCounts:counts});
 const expected=filterCatalog(es,{...state,query:''}).filter(e=>strengthScope(e.strength)==='reference'&&e.strength.proof>=90&&e.strength.proof<=100);
 assert.deepEqual(ids(matches),ids(expected));
 assert.equal(counts.dishes.get('')||0,filterCatalog(es,{...state,dish:''}).length);
 assert.equal(counts.strengths.get('unconfirmed')||0,0);
});
test('range search states inclusive reference bounds and shows individual proof on cards and comparison candidates',async()=>{
 const ui=await mount('?q=90-100+proof');
 try{
  assert.equal(ui.$('#resultCount').textContent,'89 profiles');
  assert.match(ui.$('#strengthSortNote').textContent,/90–100 proof.*inclusive.*numeric product references.*not measured venue pours/i);
  const card=ui.$('.catalog-card');
  assert.match(card.querySelector('.card-strength').textContent,/\d+(?:\.\d+)? proof.*Reference ABV/i);
  ui.click('[data-drink-id="'+card.dataset.cardId+'"]');await until(()=>ui.$('#profileTitle'));
  ui.click('#profileCompare summary');
  const query=ui.$('#compareSearch');query.value='90-100 proof';query.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#compareStatus').textContent,/of 88 matches.*90–100 proof.*inclusive.*product reference/i);
  assert.match(ui.$('#compareResults [data-compare-id]').textContent,/\d+(?:\.\d+)? proof.*product reference/i);
 }finally{ui.close();}
});
