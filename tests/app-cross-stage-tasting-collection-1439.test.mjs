import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import * as catalog from '../js/catalog.js';import{FILTER_DEFAULTS}from'../js/route.js';
const data=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const q='Which bourbons have vanilla in the aroma and pepper on the palate?',ind='Which whiskeys have pineapple in independent aroma notes and malt in independent finish notes?';
test('cross-stage grammar requires two positive literal phrases in distinct stages of one specified corpus',()=>{
 assert.equal(typeof catalog.parseCrossStageTastingQuery,'function');
 const p=catalog.parseCrossStageTastingQuery(q);assert.deepEqual(p.stages,[{stage:'Aroma',words:'vanilla'},{stage:'Palate',words:'pepper'}]);assert.equal(p.category,'Bourbon');assert.equal(p.independent,false);
 const i=catalog.parseCrossStageTastingQuery(ind);assert.deepEqual(i.stages,[{stage:'Additional aroma',words:'pineapple'},{stage:'Additional finish',words:'malt'}]);assert.equal(i.independent,true);
 for(const x of ['Which bourbons have vanilla in the aroma and pepper in the aroma?','Which bourbons have vanilla in independent aroma notes and pepper on the palate?','Which bourbons have no vanilla in the aroma and pepper on the palate?','Which whiskeys have vanilla in independent body notes and pepper in independent finish notes?'])assert.equal(catalog.parseCrossStageTastingQuery(x),null,x);
});
test('same-corpus intersection uses literal affirmative phrases, not other fields, mixed reviews, negative or prefix words',()=>{
 const p=catalog.parseCrossStageTastingQuery(q),i=catalog.parseCrossStageTastingQuery(ind);
 const row=(field,line)=>({field,line});const e={family:'Whiskey',category:'Bourbon',_tastingRows:[row('Aroma','vanilla cake'),row('Palate','black pepper')],_additionalTastingRows:[row('Aroma','fresh pineapple'),row('Finish','creamy malt')]};
 assert.equal(catalog.crossStageTastingRows(e,p).length,2);assert.equal(catalog.crossStageTastingRows(e,i).length,2);
 for(const rows of [[row('Aroma','vanilla cake pepper')],[row('Aroma','vanilla'),row('Palate','no pepper')],[row('Aroma','vanillas'),row('Palate','pepper')],[row('Aroma','vanilla'),row('Finish','pepper')]])assert.equal(catalog.crossStageTastingRows({...e,_tastingRows:rows},p).length,0);
 assert.equal(catalog.crossStageTastingRows({...e,_additionalTastingRows:[row('Aroma','pineapple')],_tastingRows:[row('Finish','malt')]},i).length,0);
});
test('actual corpus results satisfy both exact stage phrases and respect existing filters; cards show exact matching excerpts and source scope',async()=>{
 const expected=data.filter(e=>e.category==='Bourbon'&&e.menu?.status==='listed'&&e._tastingRows.some(r=>r.field==='Aroma'&&r.tokens.includes('vanilla'))&&e._tastingRows.some(r=>r.field==='Palate'&&r.tokens.includes('pepper'))&&!e._previewLabel?.startsWith('Reference needs confirmation'));
 const options={...FILTER_DEFAULTS,scope:'all',menu:'listed',query:q};assert.ok(expected.length>0);assert.deepEqual(catalog.filterCatalog(data,options).map(e=>e.id),expected.map(e=>e.id));
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{assert.equal(u.$('#resultCount').textContent,expected.length+' profile'+(expected.length===1?'':'s'));assert.match(u.$('#stageSummary').textContent,/both exact recorded stages/i);const card=u.$('.card-search-context');assert.match(card.textContent,/Aroma:.*vanilla.*Palate:.*pepper/is);assert.match(card.textContent,/not verified venue taste/i);assert.equal(u.$('#tastingQuestionJump').hidden,true);}finally{u.close();}
});
test('separate independent stage collection matches one exact reviewed sample, retains existing family restriction and provides separate sample qualification',async()=>{
 const p=catalog.parseCrossStageTastingQuery(ind),matches=data.filter(e=>e.family==='Whiskey'&&e.menu?.status==='listed'&&catalog.crossStageTastingRows(e,p).length);assert.ok(matches.some(e=>e.id==='monkey-shoulder'));
 for(const [scope,count] of [['&family=Whiskey',matches.length],['&family=Wine',0]]){const u=await mount('?menu=listed&q='+encodeURIComponent(ind)+scope);try{assert.equal(u.$('#resultCount').textContent,count+' profile'+(count===1?'':'s'));if(count){const card=[...u.win.document.querySelectorAll('.card-search-context')].find(n=>/2025 IWSC judged sample/.test(n.textContent));assert.ok(card);assert.match(card.textContent,/separate reviewed sample.*Aroma:.*pineapple.*Finish:.*malt/is);assert.doesNotMatch(card.textContent,/Short close with vanilla/);}}finally{u.close();}}
});
