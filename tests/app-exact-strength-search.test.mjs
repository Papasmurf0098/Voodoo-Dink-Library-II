import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{normalizeCatalog,filterCatalog,strengthScope}from'../js/catalog.js';
import{mount,until,root}from'./app-fixture.mjs';
const es=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const s={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const ids=rows=>rows.map(e=>e.id).sort();
test('an explicit proof or ABV value matches numeric product references, not incidental caveat text or unconfirmed labels',()=>{
 for(const [query,field,number,count] of [['100 proof','proof',100,20],['100-proof','proof',100,20],['90 proof','proof',90,22],['Proof 90','proof',90,22],['45% abv','abv',45,22],['ABV 45%','abv',45,22],['40%','abv',40,67],['46.85% ABV','abv',46.85,1],['0% abv','abv',0,0]]){
  const expected=es.filter(e=>strengthScope(e.strength)==='reference'&&e.strength[field]===number);
  const actual=filterCatalog(es,{...s,query});assert.equal(expected.length,count,query);assert.deepEqual(ids(actual),ids(expected),query);
 }
 assert.ok(!filterCatalog(es,{...s,query:'100 proof'}).some(e=>e.id==='four-roses-bourbon-formerly-yellow-label'));
 assert.deepEqual(ids(filterCatalog(es,{...s,query:'46.85% ABV'})),['1792-small-batch']);
 assert.deepEqual(filterCatalog(es,{...s,query:'201 proof'}),[]);assert.deepEqual(filterCatalog(es,{...s,query:'101% abv'}),[]);
 // Named product and original training searches remain ordinary source lookup.
 assert.ok(filterCatalog(es,{...s,query:'Evan Williams 100 proof'}).some(e=>e.id==='evan-williams-bottled-in-bond-100-proof'));
 assert.deepEqual(filterCatalog(es,{...s,query:'45% abv',trainingOnly:true}),[]);
});
test('exact strength search participates in all other filters and prospective dish/family counts',()=>{
 const scenario={...s,query:'100 proof',family:'Whiskey',dish:'roast-chicken'};
 const counts={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),menuStatuses:new Map(),flavors:new Map()};
 const result=filterCatalog(es,scenario,{navigationCounts:counts});
 assert.ok(result.length);assert.ok(result.every(e=>e.family==='Whiskey'&&e.strength.proof===100&&strengthScope(e.strength)==='reference'));
 assert.equal(counts.dishes.get('')||0,filterCatalog(es,{...scenario,dish:''}).length);
 assert.equal(counts.strengths.get('reference')||0,result.length);
 assert.equal(counts.strengths.get('unconfirmed')||0,0);
 const favorites=new Set(result.slice(0,2).map(e=>e.id));
 assert.deepEqual(ids(filterCatalog(es,{...scenario,scope:'favorites',favorites})),ids(result.slice(0,2)));
});
test('live-looking proof query shows reference scope and exact figure, then ordinary search restores unchanged format',async()=>{
 const ui=await mount('?q=100+proof');
 try{
  assert.equal(ui.$('#resultCount').textContent,'20 profiles');
  assert.match(ui.$('#strengthSortNote').textContent,/100 proof.*recorded numeric product reference.*not.*venue/i);
  const card=ui.$('[data-drink-id="evan-williams-bottled-in-bond-100-proof"]').closest('.catalog-card');
  assert.match(card.querySelector('.card-strength').textContent,/50(?:\.0)?% ABV.*100 proof.*Reference ABV/is);
  const input=ui.$('#searchInput');input.value='Evan Williams';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>ui.$('#strengthSortNote').hidden);
  const standard=ui.$('[data-drink-id="evan-williams-bottled-in-bond-100-proof"]').closest('.catalog-card');
  assert.doesNotMatch(standard.querySelector('.card-strength').textContent,/100 proof/i);
 }finally{ui.close();}
});

test('comparison candidate search supports the same exact numeric references and excludes its origin',async()=>{
 const {searchComparison}=await import('../js/catalog.js');
 const origin='evan-williams-bottled-in-bond-100-proof';
 const expected=filterCatalog(es,{...s,query:'100 proof'}).filter(e=>e.id!==origin);
 assert.equal(expected.length,19);
 assert.deepEqual(ids(searchComparison(es,origin,'100 proof')),ids(expected));
 assert.deepEqual(ids(searchComparison(es,origin,'45% ABV')),ids(filterCatalog(es,{...s,query:'45% ABV'})));
 assert.ok(searchComparison(es,origin,'Evan Williams').every(e=>e.id!==origin));
});
test('comparison proof lookup respects explicit library scope without silently widening and leaves the originating profile intact',async()=>{
 const ui=await mount('?q=100+proof');
 try{
  const origin='evan-williams-bottled-in-bond-100-proof';
  ui.click('[data-drink-id="'+origin+'"]');await until(()=>ui.$('#profileTitle'));
  ui.click('#profileCompare summary');
  const scope=ui.$('[data-action="compare-library-scope"]');
  assert.match(scope.textContent,/Library matches \(19\)/);ui.click('[data-action="compare-library-scope"]');
  const query=ui.$('#compareSearch');query.value='100 proof';query.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#compareStatus').textContent,/of 19 matches.*current library selection.*100 proof.*product reference/is);
  const choice=ui.$('#compareResults [data-compare-id]');assert.match(choice.textContent,/50(?:\.0)?% ABV.*100 proof.*reference/is);
  const route=ui.win.location.href;
  query.value='90 proof';query.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#compareStatus').textContent,/No matching drink.*current library selection.*90 proof/is);
  assert.equal(ui.$('#compareResults').children.length,0);assert.equal(scope.getAttribute('aria-pressed'),'true');
  ui.click('[data-action="compare-library-scope"]');
  assert.match(ui.$('#compareStatus').textContent,/of 22 matches.*90 proof/is);
  assert.equal(ui.win.location.href,route);assert.match(ui.$('#profileTitle').textContent,/Evan Williams/);
 }finally{ui.close();}
});
