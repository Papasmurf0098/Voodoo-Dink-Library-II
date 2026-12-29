import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {mount,until} from './app-fixture.mjs';
import {SCENARIOS,measureLayout,startFocusTrace} from './browser/layout-probe.mjs';
test('fixed public QA exercises both differing NV review/product evidence and producer-only cuvée evidence',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');
 for(const [key,q,content] of [['nonvintage-strength-question','ABV of Perrier-Jouet Grand Brut Champagne NV',/12\.5% ABV.*12% ABV/is],['unvintaged-producer-strength-question','ABV of Opera Prima Brut Sparkling Wine',/11% ABV.*Producer specification only/i]]){
  const url=new URL(SCENARIOS[key]||'', 'https://example.com/library/tests/browser/layout.html');
  assert.equal(url.searchParams.get('q'),q);assert.ok(html.includes('value="'+key+'"'));
  const u=await mount(url.search);try{u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');const trace=startFocusTrace({contentDocument:u.win.document,contentWindow:u.win});
   u.click('[data-action="service-strength-source-jump"]');assert.match(u.$('[data-nonvintage-strength-reference]').textContent,content);u.click('[data-action="profile-strength-source-return"]');const rows=trace.snapshot();trace.stop();
   for(const kind of ['strength-source-jump','strength-source-return','nonvintage-reference-heading'])assert.ok(rows.some(r=>r.target===kind||r.active===kind),kind);assert.doesNotMatch(JSON.stringify(rows),/Opera Prima|Perrier|12\.5|11%/);
  }finally{u.close();}
 }
});
test('non-vintage source geometry preserves only fixed control metrics and excludes hidden content',()=>{
 const d=new JSDOM('<div id="catalogDeck"></div><button data-action="profile-strength-source-jump">PRIVATE</button><section id="profileProductStrengthEvidence" data-nonvintage-strength-reference><button data-action="profile-strength-source-return">PRIVATE</button><a href="https://example.org/private">PRIVATE</a><a href="https://example.com/private">PRIVATE</a></section>',{pretendToBeVisual:true});
 try{const w=d.window,doc=w.document;Object.defineProperty(w,'innerWidth',{value:320});Object.defineProperty(w,'innerHeight',{value:568});Object.defineProperty(doc.documentElement,'clientWidth',{value:320});const controls=[...doc.querySelectorAll('button,a')];for(let i=0;i<controls.length;i++){const r={left:20,right:285,width:265,top:25+i*70,bottom:85+i*70,height:60};controls[i].getBoundingClientRect=()=>r;controls[i].getClientRects=()=>[r];}
  doc.elementFromPoint=(_x,y)=>controls[Math.min(3,Math.floor((y-25)/70))];
  let m=measureLayout({contentDocument:doc,contentWindow:w});assert.equal(m.nonVintageStrengthSourceAccess.count,4);assert.equal(m.nonVintageStrengthSourceAccess.shortCount,0);assert.doesNotMatch(JSON.stringify(m.nonVintageStrengthSourceAccess),/PRIVATE|example/);assert.equal(m.vintageStrengthSourceAccess.count,0);
  doc.querySelector('section').hidden=true;m=measureLayout({contentDocument:doc,contentWindow:w});assert.equal(m.nonVintageStrengthSourceAccess.count,1);
 }finally{d.window.close();}
});
