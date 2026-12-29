import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getVintageStrengthReference,getNonVintageStrengthReference,getAlternateNonVintageStrengthReference} from '../js/provenance.js';
import {mount,until} from './app-fixture.mjs';
const d=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
test('only scoped wine strength links have compact visible titles and retain the full exact named accessible source',async()=>{
 for(const id of ['chalk-hill','perrier-jouet','opera-prima','barone-fini','caymus']){
  const u=await mount('?drink='+id);try{
   u.click('[data-action="profile-strength-source-jump"]');const section=u.$('#profileProductStrengthEvidence'),links=[...section.querySelectorAll('a')],entry=d.find(e=>e.id===id),ref=getVintageStrengthReference(entry)||getNonVintageStrengthReference(entry),other=getAlternateNonVintageStrengthReference(entry),refs=other?[ref,other]:[ref];
   assert.equal(links.length,refs.length);
   for(let i=0;i<links.length;i++){
    const a=links[i],r=refs[i],visible=a.textContent.trim();assert.ok(visible.length<=30,id+': '+visible);assert.equal(a.href,r.url);assert.ok(a.getAttribute('aria-label').includes(visible.replace(/\s*↗$/,'')));assert.ok(a.getAttribute('aria-label').includes(r.title));assert.equal(a.title,r.title);assert.equal(a.target,'_blank');assert.match(a.rel,/noopener/);
   }
   assert.match(section.textContent,/not confirmation of the current venue bottle/i);
   const normal=u.$('#latestEvidence .source-links a');if(normal)assert.notEqual(normal.getAttribute('title'),ref.title,'normal source list unchanged');
   u.click('[data-action="profile-strength-source-return"]');assert.equal(u.win.document.activeElement,u.$('[data-action="profile-strength-source-jump"]'));
  }finally{u.close();}
 }
});
test('shortened scoped link copy still retains full original source titles and public URLs',async()=>{
 const u=await mount('?drink=perrier-jouet');try{let copied='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied=t}});u.click('[data-action="copy-profile-label-checklist"]');await until(()=>!!copied);const e=d.find(x=>x.id==='perrier-jouet'),ref=getNonVintageStrengthReference(e),other=getAlternateNonVintageStrengthReference(e);assert.ok(copied.includes(ref.title));assert.ok(copied.includes(ref.url));assert.ok(copied.includes(other.url));assert.ok(copied.includes(other.title));assert.ok(copied.includes('checked '+other.accessed));assert.match(copied,/not the current venue bottle/i);}finally{u.close();}
});
