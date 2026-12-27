import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount} from './app-fixture.mjs';

const ginCases=[
  ['beefeater-london-dry-gin','Beefeater London Dry Gin','2024','February 26, 2024','47%','Beefeater-London-Dry-Gin-England-94-Proof-04-01-2024.aspx',/medium body/i,/marzipan/i],
  ['aviation-american-gin','Aviation American Gin','2024','March 19, 2024','42%','Aviation-American-Gin-USA-84-Proof-04-01-2024.aspx',/medium body/i,/cedar/i],
  ['sipsmith-london-dry-gin','Sipsmith London Dry Gin','2024','March 18, 2024','41.6%','Sipsmith-London-Dry-Gin-United-Kingdom-83-2-Proof-04-01-2024.aspx',/full body/i,/angelica/i],
  ['empress-1908-indigo-gin','Empress 1908 Indigo Gin','2024','August 27, 2024','42.5%','Empress-1908-Indigo-Gin-Canada-85-Proof-10-01-2024.aspx',/medium body/i,/marzipan/i],
  ['monkey-47-schwarzwald-dry-gin','Monkey 47 Schwarzwald Dry Gin','2026','March 24, 2026','47%','Monkey-47-Schwarzwald-Dry-Gin-Germany-94-Proof-04-01-2026.aspx',/medium-to-full/i,/curry leaf/i],
];
test('five exact gin references preserve individual sample dates, strengths and checked date while excluding other variants',()=>{
  const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  for(const [id,name,year,date,abv,page,body,finish] of ginCases){
    const e=entries.find(e=>e.id===id);assert.equal(e.name,name);
    assert.match(e.tasting.body,/Not separately established/);
    const ref=getIndependentTastingReference(e);assert.ok(ref,id);
    assert.equal(ref.sourceName,'Beverage Testing Institute');assert.equal(ref.sampleYear,year);
    assert.equal(ref.dateLabel,date+' · '+abv+' reference sample');assert.equal(ref.checkedAt,'2026-12-25');
    assert.equal(ref.sourceUrl,'https://www.tastings.com/Spirits-Review/'+page);
    assert.match(ref.rows.find(r=>r.stage==='Texture / palate').line,body);
    assert.match(ref.rows.find(r=>r.stage==='Finish').line,finish);
    assert.equal(getIndependentTastingReference({...e,name:name+' Distiller’s Cut'}),null);
  }
  assert.equal(getIndependentTastingReference(entries.find(e=>e.id==='casamigos-blanco')).checkedAt,'2026-12-24');
});
test('market-specific Beefeater and Sipsmith independent samples never replace primary body and venue strength descriptions',async()=>{
  const ui=await mount('?drink=beefeater-london-dry-gin');
  try{
    const ref=ui.$('[data-independent-tasting]');assert.ok(ref);
    assert.match(ref.textContent,/47% reference sample/i);assert.match(ref.textContent,/not confirmation of the current venue bottle/i);
    const panel=ui.$('#profileCompare');panel.open=true;
    const input=ui.$('#compareSearch');input.value='Sipsmith London Dry Gin';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="sipsmith-london-dry-gin"]');
    assert.match(ui.$('#compareIndependentTasting').textContent,/Beefeater.*47% reference sample.*Sipsmith.*41.6% reference sample/is);
    const rows=[...ui.$('#compareOutput').querySelectorAll('.compare-row')];
    assert.match(rows[2].textContent,/Not separately established/);assert.match(rows[4].textContent,/Check bottle label/);
  }finally{ui.close();}
});

test('service brief offers an exact dated additional tasting shortcut without substituting primary notes or opening a new profile',async()=>{
  const ui=await mount('?drink=campari&dish=chocolate');
  try{
    const route=ui.win.location.href,before=JSON.stringify(ui.win.localStorage);
    const service=ui.$('#profileService'),jump=service.querySelector('[data-profile-section="profileIndependentTasting"]');
    assert.ok(jump);assert.match(jump.textContent,/Additional tasting reference/i);
    assert.match(service.querySelector('.service-taste h3').textContent,/Reference palate/);
    assert.match(service.querySelector('.service-taste p').textContent,/bitter orange/);
    const note=ui.$('#profileIndependentTasting');assert.ok(note);
    jump.click();assert.equal(ui.win.document.activeElement,note);
    assert.match(note.textContent,/2024.*25% reference sample.*not confirmation/is);
    assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),before);
    ui.click('#profileIndependentTasting [data-profile-section="profileService"]');
    assert.equal(ui.win.document.activeElement,jump);
    assert.equal(ui.win.location.href,route);assert.equal(ui.$('#profileTitle').textContent,'Campari');
    assert.equal(ui.win.document.querySelectorAll('#profileIndependentTasting').length,1);
  }finally{ui.close();}
  const none=await mount('?drink=ghost-blanco-tequila');
  try{
    assert.equal(none.$('#profileService [data-profile-section="profileIndependentTasting"]'),null);
    assert.equal(none.$('#profileIndependentTasting'),null);
  }finally{none.close();}
});
