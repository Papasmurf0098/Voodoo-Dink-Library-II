import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
test('non-navigation scope metadata cannot silently leave the saved view',async()=>{
 const u=await mount('?scope=favorites&family=Whiskey');try{
 const unrelated=u.win.document.createElement('span');unrelated.dataset.scope='all';u.$('#stageTitle').append(unrelated);
 const origin=u.win.location.href;unrelated.click();assert.equal(u.win.location.href,origin);assert.equal(u.$('.view-chip[data-scope="favorites"]').getAttribute('aria-pressed'),'true');
 }finally{u.close();}
});
test('invalid or unavailable catalog selectors cannot silently widen or change the current route',async()=>{
 const u=await mount('?family=Whiskey&category=Bourbon&scope=favorites');try{
 const origin=u.win.location.href;
 const category=u.$('.category-tab[data-category="Bourbon"]');category.dataset.category='White wine';category.click();assert.equal(u.win.location.href,origin);category.dataset.category='Bourbon';
 const family=u.$('.family-tab[data-family="Whiskey"]');family.dataset.family='Unknown';family.click();assert.equal(u.win.location.href,origin);family.dataset.family='Whiskey';
 const scope=u.$('.view-chip[data-scope="favorites"]');scope.dataset.scope='unknown';scope.click();assert.equal(u.win.location.href,origin);
 }finally{u.close();}
});
test('actual visible family, category and scope controls including nested labels still navigate',async()=>{
 const u=await mount('?family=Whiskey&category=Bourbon');try{
 u.click('.family-tab[data-family="Wine"] .family-tab__name');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
 u.click('.category-tab[data-category="White wine"] .category-tab__name');assert.equal(new URL(u.win.location.href).searchParams.get('category'),'White wine');
 u.click('.view-chip[data-scope="favorites"] #savedChipCount');assert.equal(new URL(u.win.location.href).searchParams.get('scope'),'favorites');
 u.click('.view-chip[data-scope="recent"]');assert.equal(new URL(u.win.location.href).searchParams.get('scope'),'recent');
 u.click('.saved-button');assert.equal(new URL(u.win.location.href).searchParams.get('scope'),'favorites');
 }finally{u.close();}
});
