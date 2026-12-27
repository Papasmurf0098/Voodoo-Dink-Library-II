import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
test('smallest CSS viewport uses extra available text width through gutters, never font shrinking or clipping',()=>{
 const rules=[...css.matchAll(/@media \(max-width: 360px\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)].map(m=>m[1]).find(block=>block.includes('.direct-answer'))||'';
 assert.match(rules,/\.app-shell\s*\{\s*padding-inline:\s*12px/);
 assert.match(rules,/\.library-stage\s*\{\s*padding-inline:\s*8px/);
 assert.match(rules,/\.direct-answer\s*\{\s*padding-inline:\s*7px/);
 assert.doesNotMatch(rules,/font-size|overflow\s*:\s*hidden|white-space\s*:\s*nowrap/);
});
