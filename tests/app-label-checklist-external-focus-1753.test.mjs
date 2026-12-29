import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',members=['stella','bud-light'],copy='[data-action="copy-label-checklist"]',show='[data-action="show-label-checklist"]';
const storage={[fav]:members,[groups]:[{name:'Label checks',ids:members}]};
function external(u,k,rows){u.win.localStorage.setItem(k,JSON.stringify(rows));u.win.dispatchEvent(new u.win.StorageEvent('storage',{key:k,storageArea:u.win.localStorage}));}
async function queue(){const u=await mount('?scope=favorites',{storage});const s=u.$('#savedGroupSelect');s.value='label checks';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));return u;}
test('external removal of final saved label check recovers focus from a now-hidden copy action',async()=>{const u=await queue();try{assert.equal(u.$(copy).textContent,'Copy label checklist (2)');u.$(copy).focus();external(u,fav,[]);assert.equal(u.$('#labelChecklistExport').hidden,true);assert.equal(u.$(copy).disabled,true);assert.equal(u.win.document.activeElement,u.$('#resultCount'));}finally{u.close();}});
test('external removal of group recovers focus from a now-hidden Show text action',async()=>{const u=await queue();try{u.$(show).focus();external(u,groups,[]);assert.equal(u.$('#labelChecklistExport').hidden,true);assert.equal(u.win.document.activeElement,u.$('#resultCount'));}finally{u.close();}});
test('external partial removals retain visible exact checklist control and scope',async()=>{const u=await queue();try{const before=u.$(copy);before.focus();external(u,fav,['stella']);assert.equal(u.$(copy),before);assert.equal(before.textContent,'Copy label checklist (1)');assert.equal(u.win.document.activeElement,before);assert.equal(u.$('#labelChecklistExport').hidden,false);}finally{u.close();}});
