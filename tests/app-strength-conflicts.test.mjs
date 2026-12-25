import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';

const conflicts=[
  ['stella','5.2','5.0'],
  ['bud-light','5.0','4.2'],
  ['corona-light','4.1','4.0'],
  ['victory-golden-monkey','9.0','9.5'],
];
const button='[data-action="label-check-queue"]';
const groups='nightcap:v2:saved-groups';

test('all four explicitly conflicting beer strengths can enter the private check queue without changing reference strength',async()=>{
  for(const [id,menu,producer] of conflicts){
    const ui=await mount('?drink='+id);
    try{
      await until(()=>ui.$('#profileTitle'));
      assert.ok(ui.$(button),id+' should offer Save to Label checks');
      assert.match(ui.$('#profileService').textContent,/check (?:the )?(?:served|current) (?:package|keg|bottle)/i);
      ui.click(button);
      assert.equal(ui.$(button).getAttribute('aria-pressed'),'true');
      assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'Label checks',ids:[id]}]);
      assert.match(ui.$('#profileService').textContent,new RegExp(menu.replace('.','\\.')+'%'));
      assert.match(ui.$('#profileService').textContent,new RegExp(producer.replace('.','\\.')+'%'));
      ui.click(button);assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');
    }finally{ui.close();}
  }
});

test('matching menu and producer strength does not offer a conflict check',async()=>{
  const ui=await mount('?drink=spearfish-amber');
  try{
    assert.equal(ui.$(button),null);
    assert.match(ui.$('#profileService').textContent,/5\.4%/);
    assert.doesNotMatch(ui.$('#profileOverview').textContent,/Menu differs/i);
  }finally{ui.close();}
});

test('beer cards distinguish recorded strength conflicts from ordinary product references',async()=>{
  const ui=await mount('?family=Beer');
  try{
    for(const [id,menu,producer] of conflicts){
      const card=ui.$('[data-card-id="'+id+'"] .card-strength');
      assert.ok(card,id);
      assert.match(card.textContent,/Reference ABV/i);
      assert.match(card.textContent,/Menu differs/i);
      assert.ok(card.querySelector('strong').textContent.includes(Number(producer).toString()),'producer remains numeric reference');
    }
    const ordinary=ui.$('[data-card-id="spearfish-amber"] .card-strength');
    assert.match(ordinary.textContent,/Reference ABV/i);
    assert.doesNotMatch(ordinary.textContent,/Menu differs/i);
  }finally{ui.close();}
});

test('exact conflict profile keeps its numeric product reference clearly distinguished from the menu',async()=>{
  const ui=await mount('?drink=bud-light');
  try{
    assert.match(ui.$('.profile-hero__strength').textContent,/4\.2% ABV.*Reference ABV.*Menu differs/s);
    assert.match(ui.$('#profileService').textContent,/5\.0%/);
    assert.match(ui.$('#profileService').textContent,/4\.2%/);
  }finally{ui.close();}
});

test('strength conflict filter predicts exact eligible results and preserves ordinary reference scope',async()=>{
  const ui=await mount('?family=Beer');
  try{
    const select=ui.$('#strengthScopeSelect');
    const option=select.querySelector('[value="menu-strength-conflict"]');
    assert.ok(option,'existing selector should include exact recorded conflicts');
    assert.match(option.textContent,/\(4\)/);
    select.value='menu-strength-conflict';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'4 profiles');
    assert.deepEqual([...ui.win.document.querySelectorAll('[data-card-id]')].map(e=>e.dataset.cardId).sort(),conflicts.map(([id])=>id).sort());
    assert.equal(new URL(ui.win.location.href).searchParams.get('strength'),'menu-strength-conflict');
    assert.match(ui.$('#strengthSortNote').textContent,/not.*venue/i);
    assert.match(select.querySelector('[value="reference"]').textContent,/\(13\)/);
    ui.click('[data-filter="strengthScope"]');
    assert.equal(ui.$('#resultCount').textContent,'13 profiles');
  }finally{ui.close();}
});

test('a shared exact conflict scope restores and predicts zero under unrelated family',async()=>{
  const ui=await mount('?family=Beer&strength=menu-strength-conflict');
  try{
    assert.equal(ui.$('#strengthScopeSelect').value,'menu-strength-conflict');
    assert.equal(ui.$('#resultCount').textContent,'4 profiles');
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(ui.$('#strengthScopeSelect [value="menu-strength-conflict"]').textContent,/\(0\)/);
  }finally{ui.close();}
});

test('an existing private queue can be reviewed from an unchecked eligible profile without saving it',async()=>{
  const fav='nightcap:v2:favorites';
  const ui=await mount('?q=Bud+Light',{storage:{[fav]:['stella'],[groups]:[{name:'Label checks',ids:['stella']}]}});
  try{
    ui.click('[data-drink-id="bud-light"]');
    await until(()=>ui.$('#profileTitle')?.textContent==='Bud Light');
    assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');
    const review='[data-action="browse-label-checks"]';
    assert.equal(ui.$(review).hidden,false,'queue is available even before saving current drink');
    assert.match(ui.$(review).textContent,/\(1\)/);
    const source=ui.win.location.href;
    ui.click(review);
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.ok(ui.$('[data-card-id="stella"]'));
    assert.equal(ui.$('[data-card-id="bud-light"]'),null);
    ui.click('[data-action="return-pairing-profile"]');
    await until(()=>ui.$('#profileTitle')?.textContent==='Bud Light');
    await until(()=>ui.win.document.activeElement?.dataset.action==='browse-label-checks');
    assert.equal(ui.win.location.href,source);
    assert.equal(ui.$(button).getAttribute('aria-pressed'),'false');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(fav)),['stella']);
    ui.$(review).focus();
    ui.win.localStorage.setItem(groups,JSON.stringify([]));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));
    assert.equal(ui.$(review).hidden,true);
    assert.equal(ui.win.document.activeElement.dataset.action,'label-check-queue');
  }finally{ui.close();}
});
