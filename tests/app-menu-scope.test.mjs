import assert from 'node:assert/strict';
import test from 'node:test';
import {mount,until} from './app-fixture.mjs';
const query='Blanche Devereaux Vol. 2';
const choice=(ui,key)=>ui.$('#menuSelect [value="'+key+'"]')?.textContent;

test('menu status options predict exact eligible alternatives without changing the current result set',async()=>{
  const ui=await mount('?family=Cocktail&q='+encodeURIComponent(query)+'&menu=listed');
  try{
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.match(choice(ui,''),/\(2\)/);
    assert.match(choice(ui,'listed'),/\(1\)/);
    assert.match(choice(ui,'not-found'),/\(1\)/);
    assert.ok(ui.$('[data-card-id="blanche-devereaux-vol-3"]'));
    assert.equal(ui.$('[data-card-id="blanche-devereaux-vol-2"]'),null);
    ui.$('#menuSelect').value='not-found';
    ui.$('#menuSelect').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.ok(ui.$('[data-card-id="blanche-devereaux-vol-2"]'));
    assert.match(choice(ui,'listed'),/\(1\)/);
  }finally{ui.close();}
});

test('changing search text clears stale menu counts until the committed result renders',async()=>{
  const ui=await mount('?family=Cocktail&q='+encodeURIComponent(query)+'&menu=listed');
  try{
    assert.match(choice(ui,'not-found'),/\(1\)/);
    const input=ui.$('#searchInput');
    input.value='unlikelysyntheticword';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.equal(choice(ui,'not-found'),'Not found on menu');
    await until(()=>ui.$('#resultCount').textContent==='0 profiles');
    assert.match(choice(ui,'not-found'),/\(0\)/);
  }finally{ui.close();}
});
test('exact historical title excluded by menu status offers scoped recovery even when a misleading research-text result remains',async()=>{
  const ui=await mount('?family=Cocktail&q='+encodeURIComponent(query)+'&menu=listed');
  try{
    const action='[data-action="switch-menu-status"]';
    assert.ok(ui.$(action),'exact match disclosure should offer menu-only switch');
    assert.equal(ui.$(action).dataset.menuStatus,'not-found');
    assert.match(ui.$('#menuScopeRecovery').textContent,/Blanche Devereaux Vol. 2/);
    assert.match(ui.$('#menuScopeRecovery').textContent,/not.*menu/i);
    ui.click(action);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.ok(ui.$('[data-card-id="blanche-devereaux-vol-2"]'));
    assert.equal(ui.$('#menuSelect').value,'not-found');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),query);
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Cocktail');
    assert.equal(ui.$('#menuScopeRecovery').hidden,true);
    assert.equal(ui.win.document.activeElement.id,'resultCount');
  }finally{ui.close();}
});

test('empty original training search can switch just the menu status and preserve query and source corpus',async()=>{
  const ui=await mount('?family=Cocktail&q='+encodeURIComponent(query)+'&menu=listed&training=1');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(choice(ui,'not-found'),/\(1\)/);
    const action='[data-action="switch-menu-status"]';
    assert.ok(ui.$(action));
    assert.match(ui.$(action).textContent,/1.*historical/i);
    ui.click(action);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.ok(ui.$('[data-card-id="blanche-devereaux-vol-2"]'));
    assert.equal(new URL(ui.win.location.href).searchParams.get('training'),'1');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),query);
    assert.equal(new URL(ui.win.location.href).searchParams.get('menu'),'not-found');
  }finally{ui.close();}
});

test('menu-only recovery retains a private saved group and never broadens to another saved record',async()=>{
  const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups';
  const ui=await mount('?scope=favorites&family=Cocktail&menu=listed&q='+encodeURIComponent(query),{
    storage:{[fav]:['blanche-devereaux-vol-2','blanche-devereaux-vol-3','fortunate-son'],
      [groups]:[{name:'Training queue',ids:['blanche-devereaux-vol-2','fortunate-son']}]}
  });
  try{
    ui.$('#savedGroupSelect').value='training queue';
    ui.$('#savedGroupSelect').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(choice(ui,'not-found'),/\(1\)/);
    assert.equal(ui.$('#menuScopeRecovery').hidden,false);
    ui.click('[data-action="switch-menu-status"]');
    assert.equal(ui.$('#savedGroupSelect').value,'training queue');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.ok(ui.$('[data-card-id="blanche-devereaux-vol-2"]'));
    assert.equal(ui.$('[data-card-id="blanche-devereaux-vol-3"]'),null);
    assert.doesNotMatch(ui.win.location.search,/training.queue/i,'private group must remain outside shareable URL');
  }finally{ui.close();}
});

test('alternate menu status is not suggested for an exact name that cannot match the selected training field',async()=>{
  const ui=await mount('?family=Cocktail&training=1&trainingField=ice&menu=listed&q='+encodeURIComponent(query));
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(choice(ui,'not-found'),/\(0\)/);
    assert.equal(ui.$('#menuScopeRecovery').hidden,true);
  }finally{ui.close();}
});

test('stale menu recovery is hidden and cannot switch scope after search text changes',async()=>{
  const ui=await mount('?family=Cocktail&menu=listed&q='+encodeURIComponent(query));
  try{
    assert.equal(ui.$('#menuScopeRecovery').hidden,false);
    const stale=ui.$('[data-action="switch-menu-status"]');
    const input=ui.$('#searchInput');
    input.value='unlikelysyntheticword';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.equal(ui.$('#menuScopeRecovery').hidden,true);
    stale.click();
    await until(()=>ui.$('#resultCount').textContent==='0 profiles');
    assert.equal(ui.$('#menuSelect').value,'listed');
    assert.equal(ui.$('#menuScopeRecovery').hidden,true);
  }finally{ui.close();}
});

test('menu recovery is suppressed during an active practice round and restored after pause',async()=>{
  const ui=await mount('?family=Cocktail&menu=listed&q='+encodeURIComponent(query));
  try{
    assert.equal(ui.$('#menuScopeRecovery').hidden,false);
    ui.click('[data-action="study-start"]');
    assert.equal(ui.$('#studyPanel').hidden,false);
    assert.equal(ui.$('#menuScopeRecovery').hidden,true,'no dead detour while reviewing a card');
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.$('#menuScopeRecovery').hidden,false);
    assert.match(ui.$('[data-action="switch-menu-status"]').textContent,/1 historical match/);
  }finally{ui.close();}
});
