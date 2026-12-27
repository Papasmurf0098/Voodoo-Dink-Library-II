import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const ids=rows=>rows.map(x=>x.id).sort(),origin='black-magic-lemonade';
const query=(ui,q)=>{const i=ui.$('#compareSearch');i.value=q;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const choice=(ui,id)=>ui.$('[data-compare-id="'+id+'"]');
test('comparison regular price lookup uses exact published placements, excludes origin and daily specials, optional exact section',()=>{
 const q=cat.parseRegularDishPriceQuery('$13.99');assert.deepEqual(ids(cat.searchComparison(entries,origin,'$13.99')),ids(entries.filter(e=>e.id!==origin&&cat.matchingRegularDrinkPriceRates(e,q).length)));
 assert.deepEqual(ids(cat.searchComparison(entries,origin,'$18',{priceSection:'brunch'})),['bottomless-mimosa','endless-bloody-mary']);
 assert.deepEqual(ids(cat.searchComparison(entries,origin,'$17.99',{priceSection:'brunch'})),[]);
 assert.deepEqual(ids(cat.searchComparison(entries,origin,'under $10',{priceSection:'happy-hour'})),[]);
});
test('explicit price candidate lookup carries exact regular unit and scope, clears on name and retains already-open comparison',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');try{ui.click('#profileCompare summary');query(ui,'$13.99');const result=choice(ui,'bourbon-peach-tea');assert.ok(result);assert.match(result.querySelector('.compare-price-match').textContent,/\$13\.99.*Cocktails/);assert.match(ui.$('#compareStatus').textContent,/published regular price.*unit.*special/i);
 ui.click('[data-compare-id="bourbon-peach-tea"]');assert.equal(ui.$('#compareOutput').dataset.compareId,'bourbon-peach-tea');query(ui,'Bourbon Peach Tea');assert.equal(choice(ui,'bourbon-peach-tea').querySelector('.compare-price-match'),null);assert.equal(ui.$('#compareOutput').dataset.compareId,'bourbon-peach-tea');
 }finally{ui.close();}
});
test('library comparison menu section scopes exact regular price candidates; no silent fallback to daily promotion',async()=>{
 const ui=await mount('?drink=breakfast-old-fashioned&family=Cocktail&menuSection=brunch');try{ui.click('#profileCompare summary');const scope=ui.$('[data-action="compare-library-scope"]');assert.equal(scope.hidden,false);ui.click('[data-action="compare-library-scope"]');query(ui,'$18');
 assert.equal(ui.$('#compareResults').children.length,2);assert.match(choice(ui,'bottomless-mimosa').querySelector('.compare-price-match').textContent,/\$18 per person.*Brunch.*Bottomless/i);
 query(ui,'$17.99');assert.equal(ui.$('#compareResults').children.length,0);assert.match(ui.$('#compareStatus').textContent,/current library selection.*Published regular price/i);assert.equal(scope.getAttribute('aria-pressed'),'true');
 query(ui,'Bellini');assert.ok(choice(ui,'bellini'));assert.equal(choice(ui,'bellini').querySelector('.compare-price-match'),null);assert.equal(scope.getAttribute('aria-pressed'),'true');
 }finally{ui.close();}
});
