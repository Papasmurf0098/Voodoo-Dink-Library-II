import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as cat from '../js/catalog.js';import {mount,until,root} from './app-fixture.mjs';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const q='Which beers under $8 have citrus on the palate?',cocktail='Which cocktails under $15 have lime on the palate?',brunch='Which brunch cocktails under $20 have orange on the palate?';
test('price and one affirmative recorded tasting phrase both match exact regular placement and primary stage',()=>{
 for(const [query,expected,stage,phrase] of [[q,['Funky Buddha Floridian','Voodoo Ranger Juicy Haze IPA'],'Palate','citrus'],[cocktail,['Verdita','Gris-Gris Rita','Blanche Devereaux Vol. 3'],'Palate','lime'],[brunch,['Aperol Spritz','Mimosa'],'Palate','orange']]){
  const p=cat.parseRegularDrinkPriceQuery(query);assert.ok(p,query);assert.equal(p.tastingStage,stage);assert.equal(p.tastingPhrase,phrase);assert.equal(p.kind,'under');
  const matches=cat.filterCatalog(entries,{...base,query});assert.deepEqual(matches.map(e=>e.name).sort(),expected.sort());
  for(const e of matches){assert.ok(cat.matchingRegularDrinkPriceRates(e,p).length);assert.ok(cat.priceTastingRows(e,p).some(r=>r.field===stage&&r.line.toLowerCase().includes(phrase)));assert.ok(cat.matchingRegularDrinkPriceRates(e,p).every(r=>r.heading!=='Daily Specials · Brunch Special'));}
 }
 const p=cat.parseRegularDrinkPriceQuery(q),fake={_tastingRows:[{field:'Palate',line:'No citrus'},{field:'Palate',line:'citrusy'},{field:'Aroma',line:'Citrus'}]};
 assert.deepEqual(cat.priceTastingRows(fake,p),[]);assert.deepEqual(cat.priceTastingRows({_tastingRows:[{field:'Palate',line:'Citrus, grain'}],_previewLabel:'Reference needs confirmation'},p),[]);
 for(const bad of ['Which beers under $8 have no citrus on the palate?','Which beers under $8 have citrus or malt on the palate?','Which beers under $8 have citrus and malt on the palate?','Which random drinks under $8 have citrus on the palate?','Which beers under $8 have citrus on the label?'])assert.equal(cat.parseRegularDrinkPriceQuery(bad),null,bad);
 assert.deepEqual(cat.filterCatalog(entries,{...base,query:q,family:'Wine'}),[]);
});
test('mobile price and tasting results label reference vs recipe expectation and retain source-specific price',async()=>{
 for(const [query,label] of [[q,/Reference palate|Reference tasting/i],[cocktail,/Expected palate|Ingredient-based expectation/i],[brunch,/Expected palate|Ingredient-based expectation/i]]){
  const u=await mount('?q='+encodeURIComponent(query));try{assert.match(u.$('#drinkPriceLookupSummary').textContent,/regular prices.*recorded.*palate.*not.*venue/is);const cards=[...u.win.document.querySelectorAll('.catalog-card')];assert.ok(cards.length);
   for(const c of cards){assert.match(c.querySelector('.card-search-context').textContent,label);assert.match(c.querySelector('.card-search-context').textContent,/Palate/);assert.match(c.querySelector('.card-search-context').textContent,/not.*venue/is);assert.ok(c.querySelector('.drink-price-match'));}
  }finally{u.close();}
 }
});
test('empty amount recovery keeps the one exact primary phrase, family and dish filters, and restores full query',async()=>{
 const zero='Which beers under $5 have citrus on the palate?';const u=await mount('?q='+encodeURIComponent(zero));try{
  assert.match(u.$('.empty-state').textContent,/No joint recorded tasting and price match/i);const clear=u.$('[data-action="clear-price-query-only"]');assert.ok(clear);assert.match(clear.textContent,/Clear price.*Palate.*citrus/i);
  u.click('[data-action="clear-price-query-only"]');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Beer');assert.equal(u.$('#searchInput').value,'Which drinks have the exact phrase citrus on the palate?');assert.match(u.$('#collectionPriceRecoveryNotice').textContent,/Price limit removed/);
  u.click('#collectionPriceRecoveryReturn');await until(()=>u.$('#searchInput').value===zero);assert.equal(u.$('#collectionPriceRecoveryReturn').hidden,true);
 }finally{u.close();}
});
async function pair(u,id){u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);const field=u.$('#tablePairingSelect');field.value=id;field.dispatchEvent(new u.win.Event('change',{bubbles:true}));}
test('separate dish options keep the combined tasting and price evidence, with no shared-match or substitution claim',async()=>{
 const u=await mount('?dish=fried-chicken&q='+encodeURIComponent(q));try{await pair(u,'gator');const scope=u.$('#tableSeparateScope');assert.match(scope.textContent,/separate.*editorial.*recorded.*Palate.*citrus/is);const rows=[...u.win.document.querySelectorAll('#tableSeparateOptions li[data-separate-drink]')];assert.equal(rows.length,2);
  for(const row of rows){assert.match(row.querySelector('.table-separate-price').textContent,/\$7 each/);assert.match(row.querySelector('.card-search-context').textContent,/Palate: citrus/i);}
  assert.equal(u.$('#dishSelect').value,'fried-chicken');assert.equal(u.$('#tablePairingSelect').value,'gator');}finally{u.close();}
});
test('table-only price recovery retains the exact tasting phrase and both dishes rather than widening the recommendations',async()=>{
 const query='Which beers under $5 have citrus on the palate?',u=await mount('?dish=fried-chicken&q='+encodeURIComponent(query));try{await pair(u,'cornbread');const origin=u.win.location.href,b=u.$('[data-action="table-pairing-clear-price"]');assert.equal(b.hidden,false);assert.match(b.textContent,/1 shared.*Palate.*citrus/i);u.click('[data-action="table-pairing-clear-price"]');assert.equal(u.$('#searchInput').value,'Which drinks have the exact phrase citrus on the palate?');assert.equal(u.$('#tablePairingSelect').value,'cornbread');assert.equal(u.$('#dishSelect').value,'fried-chicken');const ids=[...u.win.document.querySelectorAll('#tablePairingResults .table-pairing-open')].map(b=>b.dataset.drinkId);assert.equal(ids.length,1);assert.match(u.$('#tablePairingResults').textContent,/Funky Buddha Floridian/);u.click('[data-action="table-pairing-restore-price"]');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,query);}finally{u.close();}
});
