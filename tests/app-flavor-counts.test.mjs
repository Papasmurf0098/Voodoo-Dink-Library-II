import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import {normalizeCatalog,filterCatalog,FLAVOR_FILTERS} from '../js/catalog.js';
import {FILTER_DEFAULTS} from '../js/route.js';

test('prospective flavor counts ignore only the flavor filter and preserve all other navigation counts',()=>{
  const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const base={...FILTER_DEFAULTS,scope:'all',favorites:new Set(),recent:[],sort:'relevance'};
  const keys=['families','categories','dishes','tastingStages','strengths','menuSections'];
  const make=flavors=>({...Object.fromEntries([...keys,...(flavors?['flavors']:[])].map(key=>[key,new Map()])),
    supplementalCandidates:new Map([['pimp-chalice',[{trainingLine:'0.50 oz Yuzu Juice',trainingField:'ingredients'}]],['fortunate-son',[{trainingLine:'2 Dashes Angostura Bitters',trainingField:'presentation'}]],['endless-bloody-mary',[{}]]]),supplementalEligible:new Set()});
  for(const [patch,members] of [
    [{dish:'ribeye',flavor:'Sweet notes'},null],
    [{family:'Spirit',category:'Gin',flavor:'Herbal',query:'gin',strengthScope:'reference'},null],
    [{tastingOnly:true,tastingStage:'Finish',flavor:'Dry impressions',query:'oak'},null],
    [{trainingOnly:true,trainingField:'build',flavor:'Sweet notes',query:'shake'},null],
    [{family:'Cocktail',flavor:'Sweet notes'},null],
    [{scope:'favorites',favorites:new Set(['campari','amaro-montenegro','makers-mark','eagle-rare-10-year']),flavor:'Sweet notes'},new Set(['campari','amaro-montenegro','eagle-rare-10-year'])],
  ]){
    const state={...base,...patch};const map=make(true),legacy=make(false);
    const result=filterCatalog(entries,state,{navigationCounts:map,members});
    const ordinary=filterCatalog(entries,state,{navigationCounts:legacy,members});
    assert.deepEqual(result.map(x=>x.id),ordinary.map(x=>x.id));
    for(const key of keys)assert.deepEqual(map[key],legacy[key],key);
    assert.deepEqual(map.supplementalEligible,legacy.supplementalEligible);
    for(const flavor of ['',...Object.keys(FLAVOR_FILTERS)]){
      const expected=filterCatalog(entries,{...state,flavor},{members}).length;
      assert.equal(map.flavors.get(flavor)||0,expected,JSON.stringify(patch)+' / '+flavor);
    }
  }
});
test('flavor option labels show exact prospective counts and keep stable select values and focus',async()=>{
  const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const ui=await mount('?dish=ribeye&flavor=Sweet+notes');
  try{
    const select=ui.$('#flavorSelect');
    assert.equal(select.value,'Sweet notes');
    const base={...FILTER_DEFAULTS,scope:'all',favorites:new Set(),recent:[],dish:'ribeye'};
    for(const option of select.options){
      const expected=filterCatalog(entries,{...base,flavor:option.value}).length;
      assert.match(option.textContent,new RegExp('\\('+expected+'\\)$'));
    }
    const value='Dry impressions',count=filterCatalog(entries,{...base,flavor:value}).length;
    select.focus();select.value=value;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#flavorSelect'),select);assert.equal(select.value,value);
    assert.equal(ui.win.document.activeElement,select);
    assert.match(ui.$('#resultCount').textContent,new RegExp('^'+count+' profile'));
    assert.match(ui.win.location.search,/dish=ribeye/);assert.match(ui.win.location.search,/flavor=Dry\+impressions/);
    assert.match([...select.options].find(o=>o.value==='').textContent,/\(33\)$/);
  }finally{ui.close();}
});
