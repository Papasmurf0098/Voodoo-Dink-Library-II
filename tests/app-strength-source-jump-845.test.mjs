import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';import{fetchStrengthCatalog}from'./strength-synthetic-fixture.mjs';
const jump='[data-action="profile-strength-source-jump"]',back='[data-action="profile-strength-source-return"]';
test('direct and previously reviewed numeric matches open exact strength evidence and return focus',async()=>{
 for(const [id,abv,source] of [['abita-purple-haze','4.2','abita.com'],['wl-weller-antique-107','53.5','w-l-weller-antique-107']]){
  const ui=await mount('?drink='+id);try{await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.ok(ui.$(jump),id);assert.equal(ui.$('#profileSources').open,false);ui.click(jump);assert.equal(ui.$('#profileSources').open,true);assert.equal(ui.win.document.activeElement.id,'profileProductStrengthEvidenceTitle');const section=ui.$('#profileProductStrengthEvidence');assert.match(section.textContent,new RegExp(abv.replace('.','\\.')+'% ABV'));assert.match(section.textContent,/not venue bottle or serving confirmation/i);assert.ok([...section.querySelectorAll('a[href]')].some(a=>a.href.includes(source)));if(id==='abita-purple-haze')assert.doesNotMatch(section.textContent,/undefined proof/);ui.click(back);assert.equal(ui.win.document.activeElement,ui.$(jump));assert.ok(ui.$('#latestEvidence'));assert.equal(new URL(ui.win.location.href).searchParams.get('drink'),id);
  }finally{ui.close();}
 }
});
test('no matching source shortcut on menu conflicts, unresolved label, or recorded-only numeric refs',async()=>{
 for(const id of ['stella','singin-in-havana','bookers-bourbon']){
 const ui=await mount('?drink='+id,id==='singin-in-havana'?{fetch:fetchStrengthCatalog()}:{});try{await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.equal(ui.$(jump),null,id);assert.ok(ui.$('#latestEvidence'));}finally{ui.close();}
 }
});
