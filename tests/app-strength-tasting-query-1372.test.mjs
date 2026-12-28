import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as catalog from '../js/catalog.js';
import {mount,root} from './app-fixture.mjs';
const es=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const q='Which bourbons under 100 proof have vanilla on the palate?';
test('explicit reference strength and positive primary-stage words require both recorded facts',()=>{
 const parsed=catalog.parseLibraryStrengthQuery(q);
 assert.equal(parsed.category,'Bourbon');assert.equal(parsed.stage,'Palate');assert.equal(parsed.cutoff,'below');assert.equal(parsed.inclusive,false);
 const matches=catalog.filterCatalog(es,{...base,query:q});
 assert.equal(matches.length,14);assert.ok(matches.length<catalog.filterCatalog(es,{...base,query:'under 100 proof'}).length);
 for(const e of matches){assert.equal(e.category,'Bourbon');assert.equal(catalog.strengthScope(e.strength),'reference');assert.ok(e.strength.proof<100);assert.ok(catalog.referenceStrengthTastingRows(e,parsed).some(r=>r.field==='Palate'&&/\bvanilla\b/i.test(r.line)));}
 assert.deepEqual(catalog.filterCatalog(es,{...base,query:q,family:'Wine'}),[]);
 const scope=catalog.parseLibraryStrengthQuery('Which whiskeys at most 45% ABV have caramel and vanilla on the palate?');
 assert.equal(scope.family,'Whiskey');assert.equal(scope.inclusive,true);assert.equal(scope.stage,'Palate');
 const both=catalog.filterCatalog(es,{...base,query:'Which whiskeys at most 45% ABV have caramel and vanilla on the palate?'});
 assert.equal(both.length,6);for(const e of both){const text=catalog.referenceStrengthTastingRows(e,scope).map(r=>r.line).join(' ');assert.match(text,/\bcaramel\b/i);assert.match(text,/\bvanilla\b/i);}
});
test('same-stage exact phrases ignore negatives, prefixes and other stages',()=>{
 const parsed=catalog.parseLibraryStrengthQuery(q),rows=[{field:'Palate',line:'No vanilla'},{field:'Palate',line:'Vanillabean'},{field:'Aroma',line:'Vanilla'}];
 assert.deepEqual(catalog.referenceStrengthTastingRows({_tastingRows:rows},parsed),[]);
 assert.deepEqual(catalog.referenceStrengthTastingRows({_tastingRows:[...rows,{field:'Palate',line:'Oak; vanilla and spice'}]},parsed),[{field:'Palate',line:'Oak; vanilla and spice'}]);
 for(const query of ['Which bourbons under 100 proof have no vanilla on the palate?','Which bourbons under 100 proof have vanilla or oak on the palate?','Which bourbons under 100 proof have vanilla and oak and spice on the palate?','Which random drinks under 100 proof have vanilla on the palate?','Which bourbons under 100 proof have vanilla on the label?'])assert.equal(catalog.parseLibraryStrengthQuery(query),null,query);
 assert.deepEqual(catalog.parseLibraryStrengthQuery('90–100 proof'),catalog.parseReferenceStrengthQuery('90–100 proof'));
 assert.equal(catalog.parseReferenceStrengthQuery(q),null);
});
test('mobile library cards explain exact matching stage separately from recorded strength',async()=>{
 const ui=await mount('?q='+encodeURIComponent(q));
 try{assert.match(ui.$('#strengthSortNote').textContent,/under 100 proof.*Palate.*separate.*not.*same/i);
 const cards=[...ui.win.document.querySelectorAll('.catalog-card')];assert.ok(cards.length);
 for(const card of cards){assert.match(card.querySelector('.card-strength').textContent,/proof/i);assert.match(card.querySelector('.card-search-context').textContent,/Palate.*vanilla/i);}
 }finally{ui.close();}
});
