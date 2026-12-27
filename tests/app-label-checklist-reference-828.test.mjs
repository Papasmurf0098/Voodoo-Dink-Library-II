import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const ids=['jeffersons-reserve-very-old-very-small-batch-style-bottling','bardstown-bourbon-company-cabernet-finished-bourbon','stella','abita-root-beer'];
test('copied checklist includes exact reference strength where eligible and canonical public profile links without private route or fabricated values',async()=>{
  const storage={'nightcap:v2:favorites':ids,'nightcap:v2:saved-groups':[{name:'Label checks',ids}]};
  const ui=await mount('?scope=favorites&q=Stella',{storage});try{
    let copied='';Object.defineProperty(ui.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{copied=t;}}});
    const sel=ui.$('#savedGroupSelect');sel.value='label checks';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    ui.click('[data-action="copy-label-checklist"]');await until(()=>copied.length>0);
    const rows=copied.split(/\n\n/).slice(1);assert.equal(rows.length,4);
    const jeff=rows.find(r=>r.includes('Jefferson'));assert.match(jeff,/Recorded product reference: 45\.1% ABV; 90\.2 proof/i);assert.match(jeff,/2011 reference 90\.2 proof, not current 8-year Reserve/i);
    const stella=rows.find(r=>r.includes('Stella Artois'));assert.match(stella,/Menu reference 5\.2% ABV; product reference 5\.0% ABV/i);assert.doesNotMatch(stella,/Recorded product reference:/i);
    for(const row of rows.filter(r=>/Bardstown|Abita Root Beer/i.test(r)))assert.doesNotMatch(row,/Recorded product reference:|\b0% ABV/i);
    const links=rows.map(r=>r.match(/Profile reference: (https:\/\/[^\n]+)/)?.[1]);assert.ok(links.every(Boolean));
    for(const link of links){const u=new URL(link);assert.equal(u.origin,'https://example.com');assert.equal(u.pathname,'/library/');assert.deepEqual([...u.searchParams.keys()],['drink']);assert.ok(ids.includes(u.searchParams.get('drink')));}
    assert.equal(new Set(links).size,4);assert.doesNotMatch(copied,/scope=favorites|q=Stella|nightcap:/i);assert.equal((copied.match(/Observed ABV \/ proof: *\n/g)||[]).length,4);
  }finally{ui.close();}
});
