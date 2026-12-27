import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const open='#sectionProgramReferenceOpen',back='#programSearchReturn';
test('direct exact named roster opens its separate published group chart without losing section or words on return',async()=>{
 for(const [route,program,count,section] of [['?family=Cocktail&menuSection=happy-hour&q=lemon','happy hour menu',6,'happy-hour'],['?family=Cocktail&menuSection=bourbon-bash-monday','bourbon bash drinks',3,'bourbon-bash-monday']]){
  const ui=await mount(route);try{const origin=ui.win.location.href;assert.equal(ui.$(open).hidden,false);assert.match(ui.$(open).textContent,new RegExp(count+' source rows'));ui.click(open);assert.equal(ui.$('#searchInput').value,program);assert.equal(ui.$('#menuSectionSelect').value,section);assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,count);assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');assert.equal(ui.$(open).hidden,true);assert.equal(ui.$(back).hidden,false);ui.click(back);await until(()=>ui.win.location.href===origin);await until(()=>ui.win.document.activeElement.id==='sectionProgramReferenceOpen');assert.equal(ui.$('#menuSectionSelect').value,section);assert.equal(ui.$(open).hidden,false);}finally{ui.close();}
 }
});
test('ambiguous other menu sections, narrow corpora or existing origin return never get an inferred or duplicate chart action',async()=>{
 for(const route of ['?menuSection=brunch','?menuSection=monday-wines','?menuSection=happy-hour&scope=favorites','?menuSection=happy-hour&training=1','?menuSection=happy-hour&q=fat%20tuesday%20drinks']){
  const ui=await mount(route);try{assert.equal(ui.$(open).hidden,true,route);assert.equal(ui.$(open).disabled,true,route);}finally{ui.close();}
 }
 const ui=await mount('?q=happy%20hour%20menu');try{ui.click('#menuSectionQueryJump');assert.equal(ui.$('#menuSectionQueryReturn').hidden,false);assert.equal(ui.$(open).hidden,true);}finally{ui.close();}
});
test('study pause restores section source action; typing immediately prevents stale chart jump',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour');try{
  ui.click('[data-action="study-start-price"]');assert.equal(ui.$(open).hidden,true);ui.click('[data-action="study-exit"]');assert.equal(ui.$(open).hidden,false);
  const f=ui.$('#searchInput');f.value='Margarita';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(open).hidden,true);ui.$(open).click();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Margarita');assert.equal(ui.$('#searchInput').value,'Margarita');
 }finally{ui.close();}
});
