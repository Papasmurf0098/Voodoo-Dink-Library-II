import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
test('source-only program answer uses compact recovery that clears only its exact search, preserving family, dish and public filter',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=fat%20tuesday%20drinks');try{
  const empty=ui.$('.service-query-empty');assert.ok(empty);assert.equal(ui.$('#dailyDrinkReference').hidden,false);
  const clear=empty.querySelector('[data-action="clear-service-query-only"]');assert.ok(clear);assert.equal(empty.querySelector('[data-action="training-search"]'),null);assert.match(clear.textContent,/clear service search only/i);
  ui.click('[data-action="clear-service-query-only"]');assert.equal(ui.$('#searchInput').value,'');assert.equal(ui.$('#dishSelect').value,'raw-oysters');const p=new URL(ui.win.location.href).searchParams;assert.equal(p.get('family'),'Wine');assert.equal(p.get('dish'),'raw-oysters');assert.equal(p.has('q'),false);assert.equal(ui.$('#dailyDrinkReference').hidden,true);
 }finally{ui.close();}
});
test('named section query with no drink results uses compact scan, but ordinary failed searches keep the existing recovery options',async()=>{
 const direct=await mount('?family=Cocktail&q=after%20dinner%20drinks');try{assert.ok(direct.$('.service-query-empty'));assert.equal(direct.$('#menuSectionQueryJump').hidden,false);}finally{direct.close();}
 const ordinary=await mount('?q=unmatchedxyz');try{assert.equal(ordinary.$('.service-query-empty'),null);assert.ok(ordinary.$('.empty-state [data-action="training-search"]'));}finally{ordinary.close();}
});

test('pending dish recovery never advertises an unusable clear-only reference control',async()=>{
 let finish;const pending=new Promise(resolve=>finish=resolve);
 const ui=await mount('?family=Wine&dish=raw-oysters&q=fat%20tuesday%20drinks',{fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$('#dailyDrinkReference').hidden,false);assert.equal(ui.$('[data-action="clear-service-query-only"]'),null);
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$('#dishLookup').hidden);assert.ok(ui.$('[data-action="clear-service-query-only"]'));assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));ui.close();}
});
