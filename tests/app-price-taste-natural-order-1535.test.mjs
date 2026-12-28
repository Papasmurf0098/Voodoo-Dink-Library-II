import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const priceFirst='Which beers under $8 have citrus in the body?',reverse='Which beers have citrus in the body under $8?',target='Which beers have citrus on the palate under $8?';
test('natural stage-first budget order and show-me wording resolve the identical exact recorded corpus',()=>{
 for(const [subject,words,stage,price] of [['beers','citrus','palate','under $8'],['cocktails','lime','palate','less than $15'],['brunch cocktails','orange','palate','at most $20'],['beers','citrus','aroma','between $4 and $8'],['drinks','citrus','body','below $8'],['mocktails','blackberry','palate','$8']]){
  const preposition=stage==='palate'?'on':'in',canonical='Which '+subject+' '+price+' have '+words+' '+preposition+' the '+stage+'?';
  const expected=cat.parseRegularDrinkPriceQuery(canonical);assert.ok(expected,canonical);
  for(const prefix of ['Which','What','Show me','Show']){
   const query=prefix+' '+subject+' have '+words+' '+preposition+' the '+stage+' '+price+'?';
   assert.deepEqual(cat.parseRegularDrinkPriceQuery(query),expected,query);
   assert.deepEqual(cat.filterCatalog(entries,{...base,query}).map(e=>e.id),cat.filterCatalog(entries,{...base,query:canonical}).map(e=>e.id));
  }
  assert.deepEqual(cat.parseRegularDrinkPriceQuery('Show me '+subject+' '+price+' with '+words+' '+preposition+' the '+stage+'?'),expected);
 }
});
test('stage-first recovery only replaces the exact stage, retaining price expression and all affirmative guards',()=>{
 assert.deepEqual(cat.parseRegularDrinkPriceQuery(reverse),cat.parseRegularDrinkPriceQuery(priceFirst));
 assert.equal(cat.changePriceTastingStageQuery(reverse,'Palate'),target);
 assert.equal(cat.changePriceTastingStageQuery(reverse,'Aroma'),'Which beers have citrus in the aroma under $8?');
 assert.equal(cat.changePriceTastingStageQuery('Show me brunch cocktails with orange in the body at most $20?','Finish'),'Show me brunch cocktails with orange in the finish at most $20?');
 assert.equal(cat.changePriceTastingStageQuery('Which beers have citrus in the body between $8 and $5?','Aroma'),'');
 for(const bad of ['Which beers have no citrus on the palate under $8?','Which beers have citrus or malt in the aroma under $8?','Which beers have citrus and malt in the aroma under $8?','Which beers have citrus on the label under $8?','Which beers have citrus on the palate under 8?','Which beers have citrus on the palate under $8 and $9?','Which drinks have citrus in the body under $8 with no alcohol?','Which cheap beers have citrus in the body under $8?'])assert.equal(cat.parseRegularDrinkPriceQuery(bad),null,bad);
});
test('the same narrow collection recovers and restores the exact stage-first question',async()=>{
 const r='?family=Beer&menu=listed&q='+encodeURIComponent(reverse),u=await mount(r);try{
  const origin=u.win.location.href,b=u.$('[data-action="change-price-tasting-stage"][data-stage="Palate"]');assert.ok(b);assert.equal(b.dataset.count,'2');
  u.click('[data-action="change-price-tasting-stage"][data-stage="Palate"]');assert.equal(u.$('#searchInput').value,target);assert.equal(u.$('#resultCount').textContent,'2 profiles');assert.equal(u.$('#familyTabs [aria-selected="true"]')?.getAttribute('data-family')??new URL(u.win.location.href).searchParams.get('family'),'Beer');
  u.click('#strengthTastingRecoveryReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,reverse);
 }finally{u.close()}
});
test('stage-first phrase also works with one exact dish or two explicit choices, without broadening budget',async()=>{
 const q='Which beers have citrus on the palate under $8 and pair with Chicken and Biscuit and Famous Cornbread?',u=await mount('?q='+encodeURIComponent(q));try{
  const b=u.$('#pairingQuestionJump');assert.equal(b.hidden,false);assert.equal(b.dataset.budget,target);assert.equal(b.dataset.count,'1');u.click('#pairingQuestionJump');assert.equal(u.$('#searchInput').value,target);assert.equal(u.$('#dishSelect').value,'fried-chicken');assert.equal(u.$('#tablePairingSelect').value,'cornbread');assert.match(u.$('#tablePairingResults').textContent,/Funky Buddha Floridian/);
 }finally{u.close()}
});
test('show-me pairing wording and typed comparison stage recovery use the same exact budget, including return',async()=>{
 const q='Show me beers with citrus on the palate under $8 and pair with Chicken and Biscuit?',u=await mount('?q='+encodeURIComponent(q));try{
  const b=u.$('#pairingQuestionJump');assert.equal(b.hidden,false);assert.equal(b.dataset.count,'1');assert.equal(b.dataset.budget,'Show me beers with citrus on the palate under $8?');
 }finally{u.close()}
 const v=await mount('?drink=funky-buddha-floridian');try{
  if(!v.$('#profileCompare').open)v.click('#profileCompare summary');
  const f=v.$('#compareSearch');f.value=reverse;f.dispatchEvent(new v.win.Event('input',{bubbles:true}));
  const stage=v.$('[data-action="compare-price-stage"][data-stage="Palate"]');assert.ok(stage);assert.equal(stage.dataset.count,'1');
  v.click('[data-action="compare-price-stage"][data-stage="Palate"]');assert.equal(f.value,target);
  assert.match(v.$('#compareResults').textContent,/Voodoo Ranger.*\$7 each.*Palate.*citrus/is);
  v.click('#comparePriceStageReturn');assert.equal(f.value,reverse);
 }finally{v.close()}
});
