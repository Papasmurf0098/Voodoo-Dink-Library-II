import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {normalizeCatalog,filterCatalog} from '../js/catalog.js';import {FILTER_DEFAULTS} from '../js/route.js';
const es=normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')));
const groups=[['Meiomi Pinot Noir','Black Magic Lemonade'],['Monkey Shoulder','The Glenlivet 12 Year'],['Santa Margherita Pinot Grigio','Bud Light'],['Blanche Devereaux Vol. 3','Amador Double Barrel Bourbon']].map(names=>names.map(n=>es.find(e=>e.name===n)));
const base={...FILTER_DEFAULTS,scope:'all',favorites:new Set(),recent:[],query:''};
test('exact named-row membership equals full-catalog membership across all sampled family, menu, dish, flavor and strength combinations',()=>{
 const constraints=[];
 for(const family of ['All','Wine','Whiskey','Cocktail','Beer','Spirit'])for(const menu of ['','listed','not-found'])for(const dish of ['','raw-oysters','gumbo'])for(const flavor of ['','Fruit','Sweet notes'])for(const strengthScope of ['','reference','label-check-needed'])constraints.push({...base,family,menu,dish,flavor,strengthScope});
 for(const category of ['All','Red wine','Scotch whisky','Cocktail'])for(const confidence of ['High','Medium','Low'])for(const menuSection of ['','cocktails','brunch'])for(const pairingsOnly of [false,true])for(const caveatsOnly of [false,true])constraints.push({...base,category,confidence,menuSection,pairingsOnly,caveatsOnly});
 let checked=0;for(const rows of groups){assert.ok(rows.every(Boolean));const ids=new Set(rows.map(e=>e.id));for(const s of constraints){
  const full=filterCatalog(es,s).filter(e=>ids.has(e.id)).map(e=>e.id).sort();const scoped=filterCatalog(rows,s).map(e=>e.id).sort();assert.deepEqual(scoped,full,JSON.stringify({family:s.family,category:s.category,dish:s.dish,menu:s.menu,flavor:s.flavor,strength:s.strengthScope}));checked++;
 }}assert.equal(checked,2520);
});
