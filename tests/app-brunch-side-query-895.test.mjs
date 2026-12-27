import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {searchBrunchStandaloneOrdering as search} from '../js/catalog.js';
const names=x=>x.map(r=>r.name);
test('explicit Brunch scope accepts practical shorthand while currency queries remain separate without guessing other meal sides',()=>{
 assert.deepEqual(names(search('brunch toast','')),['Multi-grain Toast']);
 assert.deepEqual(names(search('potatoes','Brunch')),['Breakfast Potatoes']);
 assert.deepEqual(names(search('brunch waffle','')),['Cheddar Waffle']);
 assert.deepEqual(names(search('$6-8','Brunch')),['Multi-grain Toast','Bacon']);
 assert.deepEqual(names(search('toast','')),[]);
 assert.deepEqual(names(search('brunch toast','Dinner')),[]);
 assert.deepEqual(names(search('$9-6','Brunch')),[]);
 assert.deepEqual(names(search('avocado toast','Brunch')),[]);
});
test('global explicit Brunch shorthand opens exact side and published service window, not live availability',async()=>{
 const ui=await mount('?family=RTD&q=brunch%20toast');try{
 const link=ui.$('.empty-state [data-action="open-menu-ordering-reference"]');assert.ok(link);ui.click('.empty-state [data-action="open-menu-ordering-reference"]');await until(()=>!ui.$('#dishBrunchStandalone').hidden);
 assert.equal(ui.$('#dishBrunchStandaloneRows').children.length,1);assert.match(ui.$('#dishBrunchStandalone').textContent,/Multi-grain Toast · \$6/);assert.match(ui.$('#dishBrunchStandalone').textContent,/Published Brunch service: Saturday.*Sunday.*open.*3 PM/i);assert.match(ui.$('#dishBrunchStandalone').textContent,/not confirmation of current service/i);
 assert.equal(ui.$('#dishLookupInput').value,'brunch toast');
 }finally{ui.close();}
});

test('a real drink match remains visible alongside separate ordering action',async()=>{
 const ui=await mount('?family=Wine&q=brunch%20toast');try{assert.match(ui.$('#resultCount').textContent,/1 profile/);assert.equal(ui.$('#orderingReferenceAlternative').hidden,false);assert.ok(ui.$('[data-drink-id="laurent-perrier-brut-champagne"]'));}finally{ui.close();}
});
