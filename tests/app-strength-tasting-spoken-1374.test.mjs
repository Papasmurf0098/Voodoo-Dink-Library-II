import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {normalizeCatalog,parseLibraryStrengthQuery,filterCatalog,parseReferenceStrengthQuery} from '../js/catalog.js';import{root,mount}from'./app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),base={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const ids=q=>filterCatalog(entries,{...base,query:q}).map(e=>e.id).sort();
test('spoken strength-first and tasting-first questions preserve identical exact subject, unit, inclusive boundary and stage',()=>{
 const canonical='Which bourbons under 100 proof have vanilla on the palate?';
 for(const q of ['Which bourbons have vanilla on the palate under 100 proof?', 'Which bourbons have vanilla on the palate, under 100 proof?', 'What bourbons under 100 proof with vanilla on the palate?', 'Which  bourbons  under 100 proof have vanilla on the palate?']){
  assert.deepEqual(parseLibraryStrengthQuery(q),parseLibraryStrengthQuery(canonical),q);assert.deepEqual(ids(q),ids(canonical));}
 assert.equal(ids(canonical).length,14);
 const two='Which whiskeys at most 45% ABV have caramel and vanilla on the palate?';
 assert.deepEqual(ids('Which whiskeys have caramel and vanilla on the palate at most 45% ABV?'),ids(two));assert.equal(ids(two).length,6);
 const range='Which bourbons 90 to 100 proof have vanilla on the palate?';
 assert.deepEqual(ids('Which bourbons have vanilla on the palate proof 90 to 100?'),ids(range));assert.ok(ids(range).length);
 assert.equal(parseLibraryStrengthQuery('Which bourbons under -1 proof have vanilla on the palate?').valid,false);
});
test('compound grammar refuses ambiguous scope, negatives, mixed price, unrelated tails and unsupported stages',()=>{
 for(const q of ['Which bourbon or gin has vanilla on the palate under 100 proof?','Which bourbons have vanilla or oak on the palate under 100 proof?','Which bourbons have no vanilla on the palate under 100 proof?','Which bourbons have vanilla on the palate under $100?','Which bourbons have vanilla in additional palate notes under 100 proof?','Which bourbons have vanilla on the palate under 100 proof last year?','Which bourbons under 100 proof have vanilla on the palate or finish?','Which bourbons under 100 proof have vanilla on the palate at most 80 proof?'])assert.equal(parseLibraryStrengthQuery(q),null,q);
 assert.deepEqual(parseLibraryStrengthQuery('proof 90 to 100'),parseReferenceStrengthQuery('proof 90 to 100'));
});
test('tasting-first spoken question renders exact source note and uses unchanged drink filters',async()=>{
 const q='Which bourbons have vanilla on the palate, under 100 proof?',u=await mount('?family=Whiskey&q='+encodeURIComponent(q));try{assert.equal(u.$('#resultCount').textContent,'14 profiles');assert.match(u.$('#strengthSortNote').textContent,/under 100 proof.*Palate.*separate references/i);assert.equal(u.$('#searchInput').value,q);const cards=[...u.win.document.querySelectorAll('.catalog-card')];assert.equal(cards.length,14);assert.ok(cards.every(c=>/vanilla/i.test(c.querySelector('.card-search-context').textContent)));}finally{u.close();}
});
