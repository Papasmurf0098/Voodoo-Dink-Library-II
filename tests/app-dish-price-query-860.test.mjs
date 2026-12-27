import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{validateFood}from'../js/data.js';import * as cat from '../js/catalog.js';const {parseRegularDishPriceQuery,matchingRegularDishPriceRates,searchDishLookup}=cat;
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const by=id=>food.find(d=>d.id===id);
const ids=rows=>rows.map(d=>d.id);
test('explicit currency expressions only search verified base regular daypart rates, not add-ons, specials or inferred portions',()=>{
 for(const [q,kind,cents]of [['$19.99','exact',1999],['under $20','under',2000],['at most $20','at-most',2000],['$13','exact',1300]])assert.deepEqual(parseRegularDishPriceQuery(q),{kind,cents});
 assert.deepEqual(parseRegularDishPriceQuery('$20–$30'),{kind:'range',minCents:2000,maxCents:3000,valid:true});
 for(const q of ['You Pick 2','20','crab $20','20–30','$20.999'])assert.equal(parseRegularDishPriceQuery(q),null);
 assert.deepEqual(matchingRegularDishPriceRates(by('raw-oysters'),parseRegularDishPriceQuery('$15.99')).map(x=>[x.service,x.rate]),[['Lunch','$15.99 half dozen / $24.99 dozen']]);
 assert.deepEqual(matchingRegularDishPriceRates(by('gumbo'),parseRegularDishPriceQuery('under $12')).map(x=>[x.service,x.rate]),[['Lunch','$11.99 small / $21.99 large']]);
 assert.deepEqual(matchingRegularDishPriceRates(by('avocado-toast'),parseRegularDishPriceQuery('$3')),[]);
 assert.deepEqual(searchDishLookup(food,'$19.99','program:happy-hour'),[]);
 assert.ok(ids(searchDishLookup(food,'$19.99','Lunch')).includes('roast-chicken'));assert.ok(!ids(searchDishLookup(food,'$19.99','Dinner')).includes('roast-chicken'));
 const stale={...by('roast-chicken'),checkedAt:'2026-12-27'};assert.deepEqual(matchingRegularDishPriceRates(stale,parseRegularDishPriceQuery('$19.99')),[]);
});
const query=(ui,q)=>{const i=ui.$('#dishLookupInput');i.value=q;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const service=(ui,v)=>{const s=ui.$('#dishServiceSelect');s.value=v;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const row=(ui,id)=>ui.$('#dishLookupResults [data-dish="'+id+'"]');
test('Any service price lookup shows exact matching dayparts and full prices, explicit service narrows without changing drink filters',async()=>{
 const ui=await mount('?family=Wine');try{ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);const route=ui.win.location.href,prior=ui.$('#resultCount').textContent;
 query(ui,'$19.99');assert.equal(ui.$('#dishPriceLookupScope').hidden,false);assert.match(ui.$('#dishPriceLookupScope').textContent,/regular.*portion.*special/i);
 const r=row(ui,'roast-chicken');assert.ok(r);assert.match(r.textContent,/Lunch.*\$19.99/);assert.doesNotMatch(r.querySelector('.dish-price-match').textContent,/Dinner/);
 assert.match(ui.$('#dishServiceSelect [value="Dinner"]').textContent,/\(2\)/);assert.equal(ui.$('#resultCount').textContent,prior);assert.equal(ui.win.location.href,route);
 service(ui,'Dinner');assert.equal(row(ui,'roast-chicken'),null);assert.ok(row(ui,'shrimp-po-boy'));assert.equal(ui.$('#dishPriceStudyStart').hidden,true);
 service(ui,'program:happy-hour');assert.equal(ui.$('#dishLookupResults').children.length,0);assert.match(ui.$('#dishLookupEmptyMessage').textContent,/regular.*special/i);
 ui.click('[data-action="dish-lookup-recover"][data-recovery="service"]');assert.equal(ui.$('#dishServiceSelect').value,'');assert.ok(row(ui,'roast-chicken'));
 ui.click('#dishLookupResults [data-dish="roast-chicken"]');assert.equal(ui.$('#dishSelect').value,'roast-chicken');assert.match(ui.$('#selectedDish .dish-regular-prices').textContent,/Lunch.*\$19.99.*Dinner.*\$24.99/s);assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});
test('budget lookup shows multi-portion reference as matching one listed amount, avoids stale result on ordinary search or regular options mode',async()=>{
 const ui=await mount();try{ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);query(ui,'under $12');const gumbo=row(ui,'gumbo');assert.ok(gumbo);assert.match(gumbo.querySelector('.dish-price-match').textContent,/Lunch.*\$11.99 small.*\$21.99 large/i);assert.match(ui.$('#dishPriceLookupScope').textContent,/at least one.*portion/i);
 query(ui,'gumbo');assert.equal(ui.$('#dishPriceLookupScope').hidden,true);assert.equal(row(ui,'gumbo').querySelector('.dish-price-match'),null);
 query(ui,'$3');assert.equal(row(ui,'avocado-toast'),null);
 const check=ui.$('#dishRegularOptionsOnly');check.checked=true;check.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('#dishPriceLookupScope').hidden,true);
 }finally{ui.close();}
});
test('equivalent local redraw retains focused price source and ordinary query removes price-only UI safely',async()=>{
 const ui=await mount('?family=Wine');try{ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);query(ui,'$19.99');const link=ui.$('#dishPriceLookupScope a');assert.ok(link);link.focus();
 const only=ui.$('#dishMatchesOnly');only.checked=true;only.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('#dishPriceLookupScope a'),link);assert.equal(ui.win.document.activeElement,link);assert.ok(row(ui,'roast-chicken'));
 query(ui,'chicken');assert.equal(ui.$('#dishPriceLookupScope').hidden,true);assert.equal(ui.win.document.activeElement,ui.$('#dishLookupInput'));assert.equal(ui.$('#dishLookupResults .dish-price-match'),null);
 }finally{ui.close();}
});
