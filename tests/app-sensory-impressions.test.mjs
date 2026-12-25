import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import {normalizeCatalog,enrichEntry,FLAVOR_FILTERS,flavorMatchNotes} from '../js/catalog.js';

test('sweet and dry sensory filters only match explicit positive palate/body/finish impressions, not ingredients or unknown quantities',()=>{
  const catalog=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const find=id=>catalog.find(e=>e.id===id);
  assert.ok(FLAVOR_FILTERS['Sweet notes']);assert.ok(FLAVOR_FILTERS['Dry impressions']);
  const evidence=(id,flavor)=>flavorMatchNotes(find(id),flavor);
  assert.deepEqual(evidence('amaro-montenegro','Sweet notes'),[{field:'Palate',note:'initial sweetness'}]);
  assert.deepEqual(evidence('sugar-free-red-bull','Sweet notes'),[{field:'Palate',note:'sweet-tart energy-drink character (sensory expectation)'}]);
  assert.ok(evidence('eagle-rare-10-year','Dry impressions').some(r=>r.field==='Finish'));
  assert.ok(evidence('whispering-angel','Dry impressions').some(r=>r.field==='Body'));
  assert.ok(evidence('elit-vodka-by-stoli','Dry impressions').some(r=>r.field==='Body'));
  assert.equal(evidence('pimp-chalice','Dry impressions').length,0,'dry shake is not dry taste');
  assert.equal(evidence('colonel-eh-taylor-jr-barrel-proof','Dry impressions').length,0,'dry oak is not a whole dry impression');
  assert.equal(evidence('yellow-spot-12-year','Dry impressions').length,0,'dry barley is not whole dry impression');
  assert.equal(evidence('whistlepig-15-year-estate-oak-rye','Dry impressions').length,0,'dry wood is not whole dry impression');
  assert.equal(evidence('auchentoshan-18-year','Dry impressions').length,0,'source does not establish dry finish');
  assert.equal(evidence('depeache-mode','Sweet notes').some(r=>r.field==='Body'),false,'tea sweetness unmeasured');
  assert.equal(evidence('thomas-schmitt','Sweet notes').some(r=>r.field==='Body'),false,'label-dependent sweetness');
  assert.equal(evidence('duke-kentucky-straight-bourbon','Sweet notes').some(r=>r.field==='Finish'),false,'reviewer disagreement is not a specific claim');
  assert.equal(evidence('thomas-schmitt','Dry impressions').length,0);
  const absent=enrichEntry({id:'test',name:'Dry Gin',family:'Spirit',ingredients:['sugar'],tasting:{aroma:['sweet vanilla'],flavor:['not sweet'],body:'Texture unknown; sweetness unmeasured.',finish:'Dry oak; no dry finish established.'}});
  assert.deepEqual(flavorMatchNotes(absent,'Sweet notes'),[]);
  assert.deepEqual(flavorMatchNotes(absent,'Dry impressions'),[]);
  const sweetDry=enrichEntry({id:'two',name:'Fixture',family:'Spirit',tasting:{flavor:['gentle sweetness'],body:'Dry and bright',finish:'Long and dry'}});
  assert.equal(flavorMatchNotes(sweetDry,'Sweet notes').length,1);
  assert.equal(flavorMatchNotes(sweetDry,'Dry impressions').length,2);
});
test('sweet notes filter preserves exact source stage text and explicitly says it is not a sugar measurement',async()=>{
  const ui=await mount('?family=Spirit&flavor=Sweet+notes&q=Amaro+Montenegro');
  try{
    const select=ui.$('#flavorSelect');
    assert.equal(select.value,'Sweet notes');
    const card=ui.$('[data-card-id="amaro-montenegro"]');
    assert.ok(card);
    assert.match(card.querySelector('.card-flavor-match').textContent,/Sweet notes/);
    assert.match(ui.$('#sensoryScopeNotice').textContent,/Sensory impressions.*not sugar/is);
    assert.equal(ui.$('#sensoryScopeNotice').hidden,false);
    assert.match(card.querySelector('.card-flavor-match').textContent,/Palate: initial sweetness/);
    select.value='Dry impressions';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('[data-card-id="amaro-montenegro"]'),null);
    assert.match(ui.win.location.search,/flavor=Dry\+impressions/);
  }finally{ui.close();}
});

test('sensory impression caveat appears once beside active filters rather than on every result card',async()=>{
  const ui=await mount('?flavor=Sweet+notes');
  try{
    const select=ui.$('#flavorSelect'),notice=ui.$('#sensoryScopeNotice');
    assert.ok(notice);assert.equal(notice.hidden,false);
    assert.match(notice.textContent,/Sensory impressions.*not sugar content/i);
    assert.equal(select.getAttribute('aria-describedby'),'sensoryScopeNotice');
    const cards=[...ui.win.document.querySelectorAll('.card-flavor-match')];
    assert.ok(cards.length>10);assert.equal(ui.win.document.querySelectorAll('#sensoryScopeNotice').length,1);
    assert.ok(cards.every(card=>!card.textContent.includes('not sugar content')));
    assert.ok(cards.every(card=>card.querySelector('li')));
    select.focus();select.value='Dry impressions';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(notice.hidden,false);
    assert.match(notice.textContent,/not sugar content/i);
    assert.equal(ui.win.document.activeElement,select);
    select.value='Citrus';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(notice.hidden,true);
    assert.equal(select.hasAttribute('aria-describedby'),false);
  }finally{ui.close();}
});
