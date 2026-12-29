// Optional exhaustive synthetic audit, isolated in short fixture processes.
// No actual-device, clipboard, venue observation or user data.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {needsLabelCheck,needsIdentityLabelCheck,recordedStrengthConflict} from '../js/catalog.js';
import {getAlternateStrengthReference} from '../js/provenance.js';
const root=new URL('../',import.meta.url),data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const eligible=data.filter(needsLabelCheck),control='[data-action="copy-profile-label-checklist"]';
if(process.argv[2]==='--worker'){
  const {mount,until}=await import('../tests/app-fixture.mjs');
  for(const id of JSON.parse(process.argv[3])){
    const entry=data.find(row=>row.id===id),u=await mount('?drink='+encodeURIComponent(id)+'&q=synthetic-private-label-fixture');
    try{
      const before=[u.win.localStorage.getItem('nightcap:v2:favorites'),u.win.localStorage.getItem('nightcap:v2:saved-groups')];
      const b=u.$(control);
      if(!needsLabelCheck(entry)){assert.equal(b,null,id);continue;}
      assert.ok(b,id);assert.equal(b.getAttribute('aria-label'),'Copy label checklist for '+entry.name,id);
      let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async value=>{text=value;}}});
      u.click(control);await until(()=>text.length>0);
      assert.ok(text.includes(entry.name.replace(/\s+/g,' ').trim()),id);
      assert.match(text,/Recorded references only, not confirmation of the served bottle, keg or stock/,id);
      assert.match(text,/Observed label \/ vintage \/ batch: \nObserved ABV \/ proof: \nPackage \/ date: $/,id);
      assert.ok(text.includes('?drink='+encodeURIComponent(entry.id)),id);
      assert.doesNotMatch(text,/synthetic-private-label-fixture|[?&]q=|[?&]savedGroup=/,id);
      assert.deepEqual([u.win.localStorage.getItem('nightcap:v2:favorites'),u.win.localStorage.getItem('nightcap:v2:saved-groups')],before,id);
    } finally {u.close();}
  }
  console.log('Checked '+JSON.parse(process.argv[3]).length+' exact profiles');
}else{
  const excluded=['titos-handmade-vodka','bellini','membership-flight','private-barrel-flight','pappy-flight','red-bull','aqua-panna','blanche-devereaux-vol-3'];
  for(const id of excluded)assert.ok(data.some(row=>row.id===id&&!needsLabelCheck(row)),id);
  const ids=[...eligible.map(e=>e.id),...excluded];
  for(let i=0;i<ids.length;i+=12)process.stdout.write(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--worker',JSON.stringify(ids.slice(i,i+12))],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024}));
  console.log(JSON.stringify({eligible:eligible.length,excludedRepresentatives:excluded.length,identity:eligible.filter(needsIdentityLabelCheck).length,conflicts:eligible.filter(recordedStrengthConflict).length,alternate:eligible.filter(getAlternateStrengthReference).length,timeZone:process.env.TZ||'system'}));
}
