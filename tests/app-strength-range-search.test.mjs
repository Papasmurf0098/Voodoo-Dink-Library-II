import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{normalizeCatalog,filterCatalog,strengthScope,searchComparison,parseReferenceStrengthQuery}from'../js/catalog.js';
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

test('explicit strength cutoffs distinguish under/over from inclusive at most/at least',()=>{
 for(const [query,field,value,include,count] of [
  ['under 40% ABV','abv',40,x=>x<40,26],['below 40%','abv',40,x=>x<40,26],
  ['at most 40% ABV','abv',40,x=>x<=40,93],['up to 40% ABV','abv',40,x=>x<=40,93],
  ['over 100 proof','proof',100,x=>x>100,13],['more than 100 proof','proof',100,x=>x>100,13],
  ['at least 100 proof','proof',100,x=>x>=100,33],
 ]){
  const actual=filterCatalog(es,{...base,query});
  const expected=es.filter(e=>strengthScope(e.strength)==='reference'&&Number.isFinite(e.strength[field])&&include(e.strength[field]));
  assert.equal(expected.length,count,query);assert.deepEqual(ids(actual),ids(expected),query);
 }
 assert.deepEqual(filterCatalog(es,{...base,query:'under 101% ABV'}),[]);
 assert.deepEqual(filterCatalog(es,{...base,query:'under 40% ABV',trainingOnly:true}),[]);
 assert.equal(searchComparison(es,'evan-williams-bottled-in-bond-100-proof','at least 100 proof').length,32);
});
test('cutoff query states its boundary and same-strength shortcut stays available for a broader cutoff',async()=>{
 const ui=await mount('?q=under+40%25+ABV');
 try{
  assert.equal(ui.$('#resultCount').textContent,'26 profiles');
  assert.match(ui.$('#strengthSortNote').textContent,/under 40% ABV.*exclusive cutoff.*numeric product references/i);
  const input=ui.$('#searchInput');input.value='at most 40% ABV';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>ui.$('#resultCount').textContent==='93 profiles');
  assert.match(ui.$('#strengthSortNote').textContent,/at most 40% ABV.*inclusive cutoff/i);
 }finally{ui.close();}
 const comp=await mount('?drink=evan-williams-bottled-in-bond-100-proof');
 try{
  comp.click('#profileCompare summary');const input=comp.$('#compareSearch');
  input.value='at least 100 proof';input.dispatchEvent(new comp.win.Event('input',{bubbles:true}));
  assert.match(comp.$('#compareStatus').textContent,/of 32 matches.*at least 100 proof.*inclusive cutoff/i);
  assert.equal(comp.$('[data-action="compare-same-strength"]').hidden,false);
  comp.click('[data-action="compare-same-strength"]');assert.equal(input.value,'100 proof');
  assert.match(comp.$('#compareStatus').textContent,/of 19 matches.*Exact 100 proof/i);
 }finally{comp.close();}
});


test('malformed nested strength expressions do not recurse or silently reinterpret a range',()=>{
 for(const query of ['under over 100 proof','at least 90-100 proof','under '.repeat(12000)+'40% ABV','under 40','under 40% ABV barrel']){
  assert.equal(parseReferenceStrengthQuery(query),null);
 }
});

test('existing strength controls explain specific range and cutoff queries without adding a search mode',async()=>{
 const ui=await mount('');
 try{
  assert.match(ui.$('#strengthSearchHint').textContent,/90–100 proof.*under 40% ABV/i);
  assert.equal(ui.$('#strengthScopeSelect').getAttribute('aria-describedby'),'strengthSearchHint');
  assert.equal(ui.$('#searchInput').getAttribute('aria-label'),'Search the drink library');
  assert.equal(ui.$('#searchInput').getAttribute('aria-describedby'),'strengthSearchHint');
 }finally{ui.close();}
 const comp=await mount('?drink=evan-williams-bottled-in-bond-100-proof');
 try{
  comp.click('#profileCompare summary');
  assert.match(comp.$('label[for="compareSearch"]').textContent,/reference strength/i);
  assert.match(comp.$('#compareSearch').getAttribute('placeholder'),/90–100 proof/i);
 }finally{comp.close();}
});
