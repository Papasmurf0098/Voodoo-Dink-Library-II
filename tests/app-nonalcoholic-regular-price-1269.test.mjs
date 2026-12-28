import test from 'node:test';import assert from 'node:assert/strict';import{mount,root,until}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const words='What non-alcoholic drinks are under $7?',expected=['abita-root-beer','aqua-panna','bottled-coca-cola','iced-tea','red-bull','red-bull-watermelon','san-pellegrino','southern-sweet-tea','sugar-free-red-bull'].sort();
const state={family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',menuSection:'',strengthScope:'',query:words};
const ids=rows=>rows.map(x=>x.id).sort();
test('explicit no-dish non-alcoholic budget uses only dated menu-designated regular prices and keeps restrictive filters',()=>{
 const q=cat.parseRegularDrinkPriceQuery(words);assert.deepEqual(q,{kind:'under',cents:700,nonalcoholic:true});
 assert.equal(cat.parseRegularDishPriceQuery(words),null);
 assert.deepEqual(ids(cat.filterCatalog(entries,state)),expected);
 assert.deepEqual(ids(cat.searchComparison(entries,'aqua-panna',words)),expected.filter(id=>id!=='aqua-panna'));
 for(const override of [{family:'Beer'},{strengthScope:'reference'},{menu:'not-found'}])assert.deepEqual(cat.filterCatalog(entries,{...state,...override}),[]);
 for(const text of ['What alcohol-free drinks are under $7?','Which zero-proof drinks under $7?','Which non-alcoholic drinks under $7 pair with Filet?','Which non-alcoholic drinks under $7 without caffeine?'])assert.equal(cat.parseRegularDrinkPriceQuery(text),null,text);
 assert.deepEqual(cat.parseRegularDrinkPriceQuery('Which nonalcoholic beverages at most $6.50?'),{kind:'at-most',cents:650,nonalcoholic:true});
});
test('scoped question shows exact prices and menu-designation warning, without auto-changing selected filters',async()=>{const u=await mount('?family=Water&q='+encodeURIComponent(words));try{
 assert.equal(u.$('#resultCount').textContent,'2 profiles');assert.deepEqual([...u.win.document.querySelectorAll('#catalogDeck .card-open')].map(n=>n.dataset.drinkId).sort(),['aqua-panna','san-pellegrino']);
 assert.match(u.$('#drinkPriceLookupScope').textContent,/recorded.*menu designation.*not independently verified alcohol content/i);
 assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Water');assert.equal(new URL(u.win.location.href).searchParams.get('strength'),null);
 assert.match(u.$('[data-card-id="aqua-panna"] .drink-price-match').textContent,/\$6\.50/);
}finally{u.close();}});
test('an explicit scoped budget on an existing table does not offer an unqualified remove-budget shortcut',async()=>{const u=await mount('?dish=gator&q='+encodeURIComponent('Which non-alcoholic drinks under $8?'));try{
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);const sel=u.$('#tablePairingSelect');sel.value='bbq-shrimp';sel.dispatchEvent(new u.win.Event('change',{bubbles:true}));
 assert.equal(u.$('#tablePairingSeparateNonalcoholic').hidden,false);assert.match(u.$('#tablePairingSeparateNonalcoholic summary').textContent,/non-alcoholic options \(3 \+ 1\)/i);
 assert.equal(u.$('[data-action="table-pairing-clear-price"]').hidden,true); // clearing full query would also clear the non-alcoholic designation
}finally{u.close();}});
test('zero scoped price results do not disguise removal of non-alcoholic scope as price-only recovery',async()=>{const u=await mount('?dish=raw-oysters&q='+encodeURIComponent('Which non-alcoholic drinks under $1?'));try{
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);const sel=u.$('#tablePairingSelect');sel.value='filet';sel.dispatchEvent(new u.win.Event('change',{bubbles:true}));
 assert.equal(u.$('#tablePairingSelect').value,'filet');const b=u.$('[data-action="table-pairing-clear-price"]');assert.equal(b.hidden,false);assert.match(b.textContent,/keep menu-designated non-alcoholic/i);b.click();assert.equal(new URL(u.win.location.href).searchParams.get('strength'),'menu-nonalcoholic');
}finally{u.close();}});
