import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';import * as cat from '../js/catalog.js';
const query='Which beers are cheapest and have citrus on the palate?',high='What are the most expensive brunch cocktails and have orange on the palate?',zero='Which beers are cheapest and have honey on the palate?',alt='Which beers are cheapest and have honey in the aroma?';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),base={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
test('explicit superlative and one exact affirmative stage preserve the price placement rather than inventing a budget',()=>{
 const price=cat.parseRegularDrinkPriceQuery(query);assert.deepEqual(price,{kind:'overview',extreme:'lowest',family:'Beer',tastingStage:'Palate',tastingPhrase:'citrus'});
 assert.deepEqual(cat.parseRegularDrinkPriceQuery(high),{kind:'overview',extreme:'highest',family:'Cocktail',menuSection:'brunch',tastingStage:'Palate',tastingPhrase:'orange'});
 assert.deepEqual(cat.filterCatalog(entries,{...base,query}).map(e=>e.name).sort(),['Funky Buddha Floridian','Voodoo Ranger Juicy Haze IPA']);
 assert.equal(cat.changePriceTastingStageQuery(zero,'Aroma'),alt);
 assert.deepEqual(cat.parseRegularDrinkPriceQuery('Which beers have citrus on the palate and are cheapest?'),price);assert.equal(cat.changePriceTastingStageQuery('Which beers have honey on the palate and are cheapest?','Aroma'),'Which beers have honey in the aroma and are cheapest?');
 for(const q of ['Which beers are cheapest and have no citrus on the palate?','Which beers are cheapest and have citrus or honey on the palate?','Which beers are cheapest and have citrus and honey on the palate?','Which cheap beers are cheapest and have citrus on the palate?','Which beers are cheapest and have citrus on the label?'])assert.equal(cat.parseRegularDrinkPriceQuery(q),null,q);
});
test('positive result opens only the matching comparable placement and explains the exact stage and no budget',async()=>{
 const u=await mount('?q='+encodeURIComponent(query));try{
  const note=u.$('#drinkPriceLookupScope'),details=u.$('#drinkRegularPriceComparison');assert.match(note.textContent,/Lowest recorded prices within comparable placements, not an overall rank/);assert.match(note.textContent,/exact recorded Palate phrase: citrus/i);assert.match(note.textContent,/no budget set/i);
  assert.equal(details.open,true);assert.match(details.textContent,/exact recorded Palate phrase: citrus/i);assert.match(details.textContent,/not an overall rank/i);assert.match(details.textContent,/\$7 each.*equal recorded amount for 2 profiles/is);assert.equal(details.querySelectorAll('[data-regular-price-group]').length,1);assert.match(details.textContent,/Funky Buddha Floridian.*Voodoo Ranger Juicy Haze IPA/is);assert.doesNotMatch(details.textContent,/Bud Light/);
 }finally{u.close()}
});
test('zero exact stage matches can restore a counted same-placement price criterion in another stage',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(zero));try{
  const origin=u.win.location.href;const b=u.$('[data-action="change-price-tasting-stage"][data-stage="Aroma"]');assert.ok(b);assert.equal(b.dataset.count,'2');
  u.click('[data-action="change-price-tasting-stage"][data-stage="Aroma"]');assert.equal(u.$('#searchInput').value,alt);assert.match(u.$('#drinkRegularPriceComparison').textContent,/exact recorded Aroma phrase: honey/i);assert.equal(u.$('#drinkRegularPriceComparison').hidden,true);assert.match(u.$('#drinkPriceLookupSummary').textContent,/no comparable placement to rank/i);assert.match(u.$('#catalogDeck').textContent,/La Fin du Monde.*Corona Light|Corona Light.*La Fin du Monde/is);assert.equal(u.$('#resultCount').textContent,'2 profiles');
  u.click('#strengthTastingRecoveryReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,zero);
 }finally{u.close()}
});
