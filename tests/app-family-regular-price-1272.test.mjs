import test from 'node:test';import assert from 'node:assert/strict';import{mount,root,until}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const words='Which beers under $8?',state={family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',menuSection:'',strengthScope:'',query:words};
const ids=list=>list.map(x=>x.id).sort();
test('explicit stand-alone family budget uses only that exact catalog family and exact regular placements',()=>{
 const price=cat.parseRegularDrinkPriceQuery(words);assert.deepEqual(price,{kind:'under',cents:800,family:'Beer'});
 const expected=ids(cat.filterCatalog(entries,{...state,family:'Beer',query:'under $8'}));assert.ok(expected.length>2);assert.deepEqual(ids(cat.filterCatalog(entries,state)),expected);
 assert.deepEqual(ids(cat.searchComparison(entries,'stella',words)),expected.filter(x=>x!=='stella'));
 assert.deepEqual(cat.filterCatalog(entries,{...state,family:'Cocktail'}),[]);
 assert.deepEqual(cat.parseRegularDrinkPriceQuery('Which cocktails are between $10 and $15?'),{kind:'range',minCents:1000,maxCents:1500,valid:true,family:'Cocktail'});
 for(const unsupported of ['Which beers under $8 pair with Gumbo?','Which beers under $8 with no gluten?','Which whiskey flights under $30?','What cheap wines under $20?','constructor under $8','__proto__ under $8'])assert.equal(cat.parseRegularDrinkPriceQuery(unsupported),null,unsupported);
 assert.equal(cat.parseRegularDishPriceQuery(words),null);
});
test('existing result and table recovery retain family wording; no deceptive price-only clear of compound scope',async()=>{const u=await mount('?dish=raw-oysters&q='+encodeURIComponent('Which beers under $1?'));try{
 assert.match(u.$('#drinkPriceLookupScope').textContent,/Beer family/i);assert.equal(new URL(u.win.location.href).searchParams.get('family'),null);
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);const s=u.$('#tablePairingSelect');s.value='filet';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(s.value,'filet');assert.equal(u.$('[data-action="table-pairing-clear-price"]').hidden,true);
}finally{u.close();}});
