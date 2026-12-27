import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';
const query=(ui,q)=>{const f=ui.$('#searchInput');f.value=q;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const cue=ui=>ui.$('#profilePriceLookup');
test('explicit price candidate opens with exact matching regular placement and unit before profile facts; special remains separate',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=brunch&q=%2418');try{await until(()=>ui.$('[data-card-id="bottomless-mimosa"]'));ui.click('.card-open[data-drink-id="bottomless-mimosa"]');
 const c=cue(ui);assert.ok(c);assert.match(c.textContent,/Matching published regular price.*\$18 per person.*Brunch.*Bottomless/is);assert.doesNotMatch(c.textContent,/\$17.99/);assert.match(c.textContent,/confirm current price.*unit.*service/i);const a=c.querySelector('a');assert.equal(a.href,'https://voodoobayou.com/menu/');assert.match(a.textContent,/Menu source/);assert.ok(c.compareDocumentPosition(ui.$('.profile-facts'))&ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
 assert.match(ui.$('#profileMenuSections').textContent,/\$17.99/);assert.equal(new URL(ui.$('#profileLink').value).searchParams.has('q'),false);ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');assert.equal(ui.$('#searchInput').value,'$18');assert.ok(ui.$('[data-card-id="bottomless-mimosa"] .drink-price-match'));
 query(ui,'Bottomless Mimosa');await until(()=>!ui.$('[data-card-id="bottomless-mimosa"] .drink-price-match'));ui.click('.card-open[data-drink-id="bottomless-mimosa"]');assert.equal(cue(ui),null);assert.match(ui.$('#profileMenuSections').textContent,/\$18 per person/);
 }finally{ui.close();}
});
test('direct explicit price contexts show only source-compatible matches with no quiet fallback to another service or promotion',async()=>{
 for(const [route,expected]of [['?drink=stella&q=between+%247+and+%247','\\$7 each.*Drafts'],['?drink=bottomless-mimosa&menuSection=brunch&q=%2417.99',null],['?drink=stella&q=between+%248+and+%247',null],['?drink=bottomless-mimosa&menuSection=happy-hour&q=%2418',null],['?drink=stella',null]]){
  const ui=await mount(route);try{await until(()=>ui.$('#profileTitle'));if(expected){assert.ok(cue(ui));assert.match(cue(ui).textContent,new RegExp(expected,'i'));}else assert.equal(cue(ui),null);}finally{ui.close();}
 }
});
