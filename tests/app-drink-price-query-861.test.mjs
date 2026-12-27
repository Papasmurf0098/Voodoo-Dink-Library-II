import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const e=id=>entries.find(x=>x.id===id),p=cat.parseRegularDishPriceQuery;
const state={family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',menuSection:'',strengthScope:'',query:'$7'};
const ids=rows=>rows.map(r=>r.id).sort();
test('explicit drink prices use exact regular placements, recorded units and compatible source evidence only',()=>{
 const beer=cat.matchingRegularDrinkPriceRates(e('stella'),p('$7'));assert.deepEqual(beer.map(x=>[x.heading,x.rate]),[['Drafts','$7 each']]);
 assert.deepEqual(cat.matchingRegularDrinkPriceRates(e('aperol-spritz'),p('$14'),'brunch').map(x=>[x.heading,x.rate]),[['Bubbles','$14']]);
 assert.equal(cat.matchingRegularDrinkPriceRates(e('bottomless-mimosa'),p('$17.99'),'brunch').length,0);
 assert.match(cat.matchingRegularDrinkPriceRates(e('bottomless-mimosa'),p('$18'),'brunch')[0].rate,/per person/);
 assert.equal(cat.matchingRegularDrinkPriceRates(e('frozen-bourbon-milk-punch'),p('under $10'),'happy-hour').length,0);
 assert.equal(cat.matchingRegularDrinkPriceRates(e('santa-margherita'),p('under $20')).length,0);
 assert.equal(cat.matchingRegularDrinkPriceRates({...e('stella'),menu:{...e('stella').menu,checkedAt:'2026-12-27'}},p('$7')).length,0);
 assert.equal(cat.filterCatalog(entries,state).length,14);
 assert.equal(cat.filterCatalog(entries,{...state,family:'Cocktail',menuSection:'brunch',query:'$17.99'}).length,0);
 assert.deepEqual(ids(cat.filterCatalog(entries,{...state,family:'Cocktail',menuSection:'brunch',query:'$11'})),['bellini']);
});
const priceNode=(ui,id)=>ui.$('[data-card-id="'+id+'"] .drink-price-match');
const query=(ui,q)=>{const input=ui.$('#searchInput');input.value=q;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('price query cards and menu-section prospective counts follow exact matching placements, not ordinary scope or promotion',async()=>{
 const ui=await mount('?family=Cocktail&q=%2413.99');try{await until(()=>ui.$('#drinkPriceLookupScope')&&!ui.$('#drinkPriceLookupScope').hidden);assert.match(ui.$('#drinkPriceLookupScope').textContent,/regular.*unit.*special/i);assert.ok(priceNode(ui,'black-magic-lemonade'));assert.match(priceNode(ui,'black-magic-lemonade').textContent,/\$13\.99.*Cocktails/);assert.equal(ui.$('#regularPriceScanToggle').hidden,true);
 ui.click('#filterToggle');const select=ui.$('#menuSectionSelect');const expected=entries.filter(x=>x.family==='Cocktail'&&cat.matchingRegularDrinkPriceRates(x,p('$13.99'),'after-dinner').length).length;assert.match(select.querySelector('[value="after-dinner"]').textContent,new RegExp('\\('+expected+'\\)'));select.value='after-dinner';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('#resultCount').textContent,expected+' profiles');assert.equal(priceNode(ui,'black-magic-lemonade'),null);assert.match(priceNode(ui,'the-big-lebowski').textContent,/After-dinner/);assert.equal(ui.$('[data-action="study-start-price"]').hidden,true);
 select.value='happy-hour';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.match(ui.$('#drinkPriceLookupScope').textContent,/special.*separate/i);
 }finally{ui.close();}
});
test('beer price query is shared by catalog, exact dish pairing and two-dish result; ordinary same-ID search clears all price cues',async()=>{
 const ui=await mount('?family=Beer&dish=frenchmen-fried-oysters&q=%247');try{await until(()=>priceNode(ui,'stella'));assert.match(priceNode(ui,'stella').textContent,/\$7 each.*Drafts/);
 ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const select=ui.$('#tablePairingSelect');select.value='bbq-shrimp';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
 const card=()=>ui.$('.table-pairing-open[data-drink-id="stella"]')?.closest('.table-pairing-card');assert.ok(card());assert.equal(card().querySelector('.drink-price-match').textContent,priceNode(ui,'stella').textContent);assert.equal(ui.$('#tableRegularPriceToggle').hidden,true);
 query(ui,'Stella');await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Stella');assert.equal(priceNode(ui,'stella'),null);assert.equal(card().querySelector('.drink-price-match'),null);assert.equal(ui.$('#drinkPriceLookupScope').hidden,true);assert.equal(select.value,'bbq-shrimp');
 }finally{ui.close();}
});
