import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount} from './app-fixture.mjs';import {measureLayout,SCENARIOS} from './browser/layout-probe.mjs';
const route='compare-price-taste-library',jump='#profileSections [data-current-price-taste]';
const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height,x:left,y:top});
test('public layout fixture measures shortcut within the scrollable chooser, not just viewport, without content',async()=>{
 const u=await mount(new URL(SCENARIOS[route],'https://example.com/library/tests/browser/layout.html').search);try{
  const doc=u.win.document,b=u.$(jump),chooser=u.$('#profileSections');
  assert.ok(b);
  const area=rect(12,80,296,120),fully=rect(20,100,280,48),clipped=rect(20,180,280,48);
  chooser.getBoundingClientRect=()=>area; b.getBoundingClientRect=()=>fully;b.getClientRects=()=>[fully];doc.elementFromPoint=()=>b;
  assert.equal(measureLayout({contentDocument:doc,contentWindow:u.win}).comparePriceTasteShortcutAccess.count,0);
  chooser.open=true;
  let m=measureLayout({contentDocument:doc,contentWindow:u.win}).comparePriceTasteShortcutAccess;assert.equal(m.count,1);assert.equal(m.fullyVisibleCount,1);assert.equal(m.centerHitCount,1);assert.equal(m.shortCount,0);
  b.getBoundingClientRect=()=>clipped;b.getClientRects=()=>[clipped];
  m=measureLayout({contentDocument:doc,contentWindow:u.win}).comparePriceTasteShortcutAccess;assert.equal(m.count,1);assert.equal(m.first.visibleHeight,20);assert.equal(m.fullyVisibleCount,0);assert.equal(m.centerHitCount,0);assert.equal(m.first.centerHit,null);assert.doesNotMatch(JSON.stringify(m),/Voodoo|citrus|\$7|Palate/i);
  u.click(jump);assert.equal(measureLayout({contentDocument:doc,contentWindow:u.win}).comparePriceTasteShortcutAccess.count,0);
  assert.equal(u.$('[data-action="compare-library-scope"]').getAttribute('aria-pressed'),'true');
 }finally{u.close()}
});

test('published fixture imports the new geometry probe version',()=>{const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');assert.match(html,/layout-probe\.mjs\?v=80/);});
