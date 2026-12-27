import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,normalizeText,resolveExactListedDrink} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')));
test('cached exact listed identity agrees with prior whole-name resolver for every catalog name and alias',()=>{
 const names=new Set(entries.flatMap(e=>[e.name,...(e.aliases||[]),e.menu?.displayName].filter(Boolean).map(normalizeText)));
 for(const name of names){const old=entries.filter(e=>!e.duplicateOf&&e.menu?.status==='listed'&&[e.name,...(e.aliases||[])].some(v=>normalizeText(v)===name));assert.equal(resolveExactListedDrink(entries,name),old.length===1?old[0]:null,name);}
});
test('exact identity cache preserves ambiguous aliases, ignores menu-only titles and avoids rescanning same roster',()=>{
 let reads=0;const make=(id,name,aliases=[],extra={})=>({id,get name(){reads++;return name;},aliases,menu:{status:'listed',displayName:'venue only'},...extra});
 const a=make('a','One',['shared','first']),b=make('b','Two',['shared']),historical=make('h','Historical',[],{menu:{status:'not-found'}}),duplicate=make('dupe','First',[],{duplicateOf:'a'});
 const roster=[a,b,historical,duplicate];assert.equal(resolveExactListedDrink(roster,'first'),a);assert.equal(resolveExactListedDrink(roster,'shared'),null);assert.equal(resolveExactListedDrink(roster,'venue only'),null);assert.equal(resolveExactListedDrink(roster,'historical'),null);
 const initial=reads;for(let i=0;i<100;i++)assert.equal(resolveExactListedDrink(roster,'first'),a);assert.equal(reads,initial);
 assert.equal(resolveExactListedDrink([b],'two'),b);assert.equal(resolveExactListedDrink([b],'first'),null);assert.equal(resolveExactListedDrink([a,a],'one'),null);
});
