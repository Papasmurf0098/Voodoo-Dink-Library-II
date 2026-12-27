import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {JSDOM} from 'jsdom';import {SCENARIOS,measureLayout} from './browser/layout-probe.mjs';
const expected={
 'choice-comparison-proof':'Which has lower proof Weller or Bernheim Original Wheat Whiskey?',
 'choice-comparison-independent':'Compare independent finish of Monkey Shoulder and Glenlivet',
 'choice-comparison-original':'Compare original glass and garnish for The Big Lebowski and Turbo Lover',
 'choice-pairing-single':'Does Meiomi go with Raw Oysters?',
 'choice-pairing-compare':'Compare pairings for Monkey Shoulder and Weller with Brick Oven Roasted Chicken',
 'choice-price-ambiguous':'How much is Cajun?'
};
test('six new public QA scenes cover pair recovery and an intentional domain ambiguity',()=>{const html=readFileSync(new URL('./browser/layout.html',import.meta.url),'utf8');for(const [k,q] of Object.entries(expected)){assert.ok(SCENARIOS[k],k);assert.equal(new URL(SCENARIOS[k],'https://example.test/library/tests/browser/layout.html').searchParams.get('q'),q);assert.ok(html.includes('value="'+k+'"'));}assert.doesNotMatch(html,/localStorage|sessionStorage|postMessage/);});
test('scope metric detects a rendered-but-offscreen title and measures description coverage without private data',()=>{
 const d=new JSDOM('<div id="catalogDeck"></div><section id="availabilityNameChoices"><p id="availabilityNameChoiceTitle">PRIVATE TITLE</p><button aria-describedby="availabilityNameChoiceTitle PRIVATE_UNRELATED" data-action="choose-availability-name">PRIVATE A</button><button data-action="choose-availability-name">PRIVATE B</button><button disabled aria-describedby="availabilityNameChoiceTitle" data-action="choose-availability-name">PRIVATE DISABLED</button></section>');try{
 const doc=d.window.document,w=d.window;Object.defineProperty(w,'innerWidth',{value:320});Object.defineProperty(w,'innerHeight',{value:568});Object.defineProperty(doc.documentElement,'clientWidth',{value:320});const h=doc.querySelector('p'),[a,b,c]=doc.querySelectorAll('button');let y=-185;
 const rect=(top,height)=>({left:24,right:288,top,bottom:top+height,width:264,height});
 for(const [el,r] of [[h,()=>rect(y,174)],[a,()=>rect(y+185,97)],[b,()=>rect(y+290,97)],[c,()=>rect(y+400,97)]]){el.getBoundingClientRect=r;el.getClientRects=()=>[r()];Object.defineProperty(el,'clientWidth',{value:264});Object.defineProperty(el,'scrollWidth',{value:264});}
 let m=measureLayout({contentDocument:doc,contentWindow:w}).nameChoiceScope;
 assert.deepEqual(m,{top:-185,bottom:-11,height:174,visibleHeight:0,fullyVisible:false,choiceCount:2,describedChoiceCount:1});assert.doesNotMatch(JSON.stringify(m),/PRIVATE/);
 y=12;b.setAttribute('aria-describedby','availabilityNameChoiceTitle');m=measureLayout({contentDocument:doc,contentWindow:w}).nameChoiceScope;
 assert.deepEqual(m,{top:12,bottom:186,height:174,visibleHeight:174,fullyVisible:true,choiceCount:2,describedChoiceCount:2});
 y=510;m=measureLayout({contentDocument:doc,contentWindow:w}).nameChoiceScope;assert.equal(m.visibleHeight,58);assert.equal(m.fullyVisible,false);
 doc.querySelector('section').hidden=true;assert.equal(measureLayout({contentDocument:doc,contentWindow:w}).nameChoiceScope,null);
 }finally{d.window.close();}
});
