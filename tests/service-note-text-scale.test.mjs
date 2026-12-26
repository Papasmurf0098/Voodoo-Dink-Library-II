import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
const section=css.match(/\.library-footer\s*\{([^}]+)\}/)?.[1];
test('revision and offline footer text uses scalable font and width-constrained wrapping for evidence links and status',()=>{
 assert.match(section,/font-size:\s*\.75rem/);
 const link=css.match(/\.library-footer a\s*\{([^}]+)\}/)?.[1];
 assert.match(link,/min-height:\s*44px/);
 assert.match(link,/max-width:\s*100%/);
 assert.match(link,/min-width:\s*0/);
 assert.match(link,/overflow-wrap:\s*anywhere/);
 const status=css.match(/#offlineCheckStatus\s*\{([^}]+)\}/)?.[1];
 assert.match(status,/overflow-wrap:\s*anywhere/);
 assert.match(status,/min-width:\s*0/);
 assert.doesNotMatch(status,/max-height|line-clamp/);
});
test('dish finder and reviewed service example notes scale from their established 13px base',()=>{
 for(const re of [
 /\.dish-lookup-note,\s*#dishLookupCount\s*\{([^}]+)\}/,
 /\.dish-examples-note\s*\{([^}]+)\}/,
 /\.dish-example small,\s*\.dish-example-flavor,\s*\.dish-example-caution\s*\{([^}]+)\}/,
 ])assert.match(css.match(re)?.[1],/font-size:\s*\.8125rem/);
});
test('public layout probe measures all nine service/edition labels without collecting their text',()=>{
 const list=probe.match(/const readingMetrics=\[([^\]]+(?:\][^\]]*)*?)\s*\.flatMap\(selector=>\{/s)?.[0]||'';
 for(const selector of ['#libraryRevision','.library-footer a[href="RELEASE_NOTES.md"]','#offlineCheckStatus','#dishLookupCount','.dish-lookup-note','.dish-examples-note','.dish-example-flavor','.dish-example small','.dish-example-caution','#tablePairingMenuContext','.table-pairing-flavor','.table-pairing-strength'])assert.ok(list.includes("'"+selector+"'"),selector);
 assert.match(probe,/return \[\{selector,fontSize:style\.fontSize,lineHeight:style\.lineHeight\}\]/);
});
