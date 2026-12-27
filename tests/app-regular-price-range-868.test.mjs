import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{validateFood}from'../js/data.js';import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root)))),entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const query=(ui,id,q)=>{const i=ui.$(id);i.value=q;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const p=cat.parseRegularDishPriceQuery,ids=x=>x.map(e=>e.id).sort();
test('explicit inclusive between-price syntax uses exact cents, keeps existing unsupported and prose syntax ordinary',()=>{
 assert.deepEqual(p('between $11.99 and $12.0'),{kind:'range',minCents:1199,maxCents:1200,valid:true});
 assert.deepEqual(p('between $15 and $10'),{kind:'range',minCents:1500,maxCents:1000,valid:false});
 assert.deepEqual(p('$20–$30'),p('between $20 and $30'));
 for(const q of ['20–30','between 10 and 20','between $5 and $6 some food','between $11.999 and $12'])assert.equal(p(q),null);
 const gumbo=food.find(d=>d.id==='gumbo');assert.deepEqual(cat.matchingRegularDishPriceRates(gumbo,p('between $11.99 and $12')).map(x=>[x.service,x.matchedParts]),[['Lunch',['$11.99 small']]]);
 assert.deepEqual(cat.matchingRegularDishPriceRates(gumbo,p('between $12 and $11.99')),[]);
 assert.deepEqual(ids(cat.searchComparison(entries,'black-magic-lemonade','between $13.99 and $13.99')),ids(cat.searchComparison(entries,'black-magic-lemonade','$13.99')));
 assert.deepEqual(ids(cat.searchComparison(entries,'breakfast-old-fashioned','between $17.99 and $18',{priceSection:'brunch'})),['bottomless-mimosa','endless-bloody-mary']);
 assert.deepEqual(cat.searchDishLookup(food,'between $10 and $20','program:happy-hour'),[]);
});
test('main price range and invalid range recover without changing family, ordinary query clears cues',async()=>{
 const ui=await mount('?family=Beer&q=between+%247+and+%247');try{await until(()=>!ui.$('#drinkPriceLookupScope').hidden);assert.match(ui.$('#drinkPriceLookupScope').textContent,/inclusive.*both endpoints/i);assert.match(ui.$('[data-card-id="stella"] .drink-price-match').textContent,/\$7 each/);
 query(ui,'#searchInput','between $8 and $7');await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.match(ui.$('#drinkPriceLookupScope').textContent,/invalid.*lower/i);assert.equal(ui.$('#drinkPriceLookupScope a'),null);assert.ok(ui.$('[data-action="clear-price-query-only"]'));
 query(ui,'#searchInput','Stella');await until(()=>ui.$('[data-card-id="stella"]'));assert.equal(ui.$('#drinkPriceLookupScope').hidden,true);assert.equal(ui.$('[data-card-id="stella"] .drink-price-match'),null);
 }finally{ui.close();}
});
test('dish and second dish range preserve full regular rates, shared counts and specific matching parts',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);query(ui,'#dishLookupInput','between $11.99 and $12');assert.match(ui.$('#dishPriceLookupScope').textContent,/inclusive.*both endpoints/i);assert.match(ui.$('#dishLookupResults [data-dish="gumbo"] .dish-price-match').textContent,/Lunch.*\$11.99 small.*\$21.99 large/i);
 query(ui,'#dishLookupInput','between $12 and $11');assert.match(ui.$('#dishLookupEmptyMessage').textContent,/invalid.*lower/i);assert.equal(ui.$('#dishLookupResults').children.length,0);
 ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);query(ui,'#tablePairingSearch','between $11.99 and $12');assert.match(ui.$('#tablePairingSearchCount').textContent,/inclusive.*both endpoints/i);let option=ui.$('#tablePairingSelect [value="gumbo"]');assert.match(option.textContent,/Lunch.*\$11.99 small/);assert.doesNotMatch(option.textContent,/Dinner|\$21.99/);
 const select=ui.$('#tablePairingSelect');select.value='gumbo';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));query(ui,'#tablePairingSearch','between $12 and $11');assert.equal(select.value,'gumbo');assert.match(ui.$('#tablePairingSearchCount').textContent,/invalid.*lower/i);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{ui.close();}
});
test('comparison bounded range retains source link on valid results and hides it for reversed range without closing comparison',async()=>{
 const ui=await mount('?drink=breakfast-old-fashioned&family=Cocktail&menuSection=brunch');try{ui.click('#profileCompare summary');ui.click('[data-action="compare-library-scope"]');query(ui,'#compareSearch','between $17.99 and $18');assert.equal(ui.$('#compareResults').children.length,2);assert.match(ui.$('#compareStatus').textContent,/inclusive.*both endpoints/i);assert.equal(ui.$('#comparePriceSource').hidden,false);ui.click('[data-compare-id="bottomless-mimosa"]');query(ui,'#compareSearch','between $18 and $17.99');assert.equal(ui.$('#compareResults').children.length,0);assert.match(ui.$('#compareStatus').textContent,/invalid.*lower/i);assert.equal(ui.$('#comparePriceSource').hidden,true);assert.equal(ui.$('#compareOutput').dataset.compareId,'bottomless-mimosa');
 }finally{ui.close();}
});
