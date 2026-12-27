import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {JSDOM} from 'jsdom';import {SCENARIOS,measureLayout} from './browser/layout-probe.mjs';
const html=readFileSync(new URL('./browser/layout.html',import.meta.url),'utf8'),expected={
 'study-proof-source':'Which has higher proof Bernheim Original Wheat Whiskey or Mellow Corn?',
 'study-price-source':'Which is cheaper Bellini or Aperol Spritz?',
 'study-tasting-source':'Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year',
 'study-original-source':'Compare original glass and garnish for The Big Lebowski and Turbo Lover Espresso Martini',
 'study-pairing-source':"How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?"
};
test('fixed public layout scenarios permit direct source study without hidden auto-start',()=>{
 for(const [key,q] of Object.entries(expected)){assert.ok(SCENARIOS[key],key);const url=new URL(SCENARIOS[key],'https://example.com/library/tests/browser/layout.html');assert.equal(url.pathname,'/library/');assert.deepEqual(Object.fromEntries(url.searchParams),{q});assert.ok(html.includes('value="'+key+'"'));}assert.doesNotMatch(html,/localStorage|sessionStorage|postMessage/);
});
test('probe distinguishes visible, above-reader, and covered comparison actions with fixed geometry only',()=>{
 const d=new JSDOM('<main id="catalogDeck"></main><div class="profile-scroll"><div id="compareOutput"><div id="compareStrengthReference"><h4>PRIVATE HEADING</h4><div id="compareStudyPrepareSlot"><button data-action="compare-study-prepare" data-query="PRIVATE QUERY">PRIVATE PREPARE</button></div></div></div></div><div id="studyPanel" hidden><button data-action="study-return-comparison">PRIVATE RETURN</button></div><span id="privateCover">PRIVATE COVER</span>');try{
 const doc=d.window.document,win=d.window;Object.defineProperty(win,'innerWidth',{value:320});Object.defineProperty(win,'innerHeight',{value:568});Object.defineProperty(doc.documentElement,'clientWidth',{value:320});const b=doc.querySelector('[data-action="compare-study-prepare"]'),reader=doc.querySelector('.profile-scroll'),ret=doc.querySelector('[data-action="study-return-comparison"]'),cover=doc.querySelector('#privateCover');let y=170,hit=b;
 const box=(left,top,width,height)=>({left,right:left+width,top,bottom:top+height,width,height});const set=(el,rect)=>{el.getBoundingClientRect=rect;el.getClientRects=()=>[rect()];Object.defineProperty(el,'clientWidth',{value:rect().width});Object.defineProperty(el,'scrollWidth',{value:rect().width});};
 set(reader,()=>box(0,136,320,432));set(b,()=>box(20,y,242,96));set(ret,()=>box(20,290,230,96));doc.elementFromPoint=()=>hit;
 let m=measureLayout({contentDocument:doc,contentWindow:win}).comparisonStudyAccess;assert.equal(m.prepareCount,1);assert.deepEqual(m.prepare,{placement:'strength',height:96,width:242,top:170,bottom:266,visibleHeight:96,fullyVisible:true,centerHit:true});assert.equal(m.returnCount,0);assert.equal(m.return,null);assert.doesNotMatch(JSON.stringify(m),/PRIVATE/);
 y=-2012;m=measureLayout({contentDocument:doc,contentWindow:win}).comparisonStudyAccess;assert.equal(m.prepare.visibleHeight,0);assert.equal(m.prepare.fullyVisible,false);assert.equal(m.prepare.centerHit,null);assert.equal(m.prepare.top,-2012);
 y=170;hit=cover;m=measureLayout({contentDocument:doc,contentWindow:win}).comparisonStudyAccess;assert.equal(m.prepare.centerHit,false);assert.equal(m.prepare.fullyVisible,true);
 y=110;hit=b;m=measureLayout({contentDocument:doc,contentWindow:win}).comparisonStudyAccess;assert.equal(m.prepare.visibleHeight,70);assert.equal(m.prepare.fullyVisible,false);assert.equal(m.prepare.centerHit,true);
 const duplicate=b.cloneNode(true);b.parentElement.append(duplicate);set(duplicate,()=>box(20,300,242,96));m=measureLayout({contentDocument:doc,contentWindow:win}).comparisonStudyAccess;assert.equal(m.prepareCount,2);duplicate.remove();
 doc.querySelector('#compareOutput').hidden=true;doc.querySelector('#studyPanel').hidden=false;hit=ret;m=measureLayout({contentDocument:doc,contentWindow:win}).comparisonStudyAccess;assert.equal(m.prepareCount,0);assert.equal(m.prepare,null);assert.equal(m.returnCount,1);assert.equal(m.return.placement,'study');assert.equal(m.return.centerHit,true);assert.doesNotMatch(JSON.stringify(m),/PRIVATE/);
 }finally{d.window.close();}
});
