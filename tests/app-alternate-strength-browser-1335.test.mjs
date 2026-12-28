import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import{mount}from'./app-fixture.mjs';
import {SCENARIOS,measureLayout} from './browser/layout-probe.mjs';
import {JSDOM} from 'jsdom';

test('fixed alternate-strength spoken question covers exact grouped proof comparison',async()=>{
 const route=SCENARIOS['alternate-proof-two'];
 assert.equal(route,'../../?q=Which+has+higher+proof+Don+Julio+70+Cristalino+or+Don+Julio+1942%3F');
 const u=await mount(new URL(route,'https://example.com/library/tests/browser/layout.html').search);
 try{
  assert.equal(u.$('#drinkQuestionJump').querySelectorAll('.direct-answer-block').length,4);
  const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');
  assert.match(html,/value="alternate-proof-two"/);assert.match(html,/layout-probe\.mjs\?v=67/);
 }finally{u.close();}
});

test('group disclosure and member target probes report geometry only, excluding folded members',()=>{
 const dom=new JSDOM('<main id="catalogDeck"><details class="regular-price-group-members" open><summary>Private group text</summary><button class="regular-price-member-open">Private name</button></details></main>');
 try{
  const doc=dom.window.document,win=dom.window;
  Object.defineProperty(win,'innerWidth',{value:320});Object.defineProperty(win,'innerHeight',{value:568});
  const summary=doc.querySelector('summary'),button=doc.querySelector('button');
  const set=(el,top,h)=>{const r={left:10,right:270,top,bottom:top+h,width:260,height:h};el.getBoundingClientRect=()=>r;el.getClientRects=()=>[r];};
  set(summary,10,58);set(button,100,44);doc.elementFromPoint=(x,y)=>y<100?summary:button;
  const m=measureLayout({contentDocument:doc,contentWindow:win});
  assert.equal(m.regularPriceGroupDisclosureAccess.count,1);assert.equal(m.regularPriceGroupDisclosureAccess.centerHitCount,1);
  assert.equal(m.regularPriceMemberAccess.count,1);assert.equal(m.regularPriceMemberAccess.shortCount,0);
  assert.doesNotMatch(JSON.stringify([m.regularPriceGroupDisclosureAccess,m.regularPriceMemberAccess]),/Private/);
  doc.querySelector('details').open=false;
  const folded=measureLayout({contentDocument:doc,contentWindow:win});
  assert.equal(folded.regularPriceGroupDisclosureAccess.count,1);
  assert.equal(folded.regularPriceMemberAccess.count,0);
 }finally{dom.window.close();}
});
