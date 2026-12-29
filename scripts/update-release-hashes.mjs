// Generates the committed release identity and exact byte hashes. No build step
// is required for GitHub Pages. Run after editing protected assets or sw.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { COCKTAIL_BUILD_SHEETS } from '../js/build-sheets.js';
const root = new URL('../', import.meta.url);
const file = new URL('sw.js',root);
const source = readFileSync(file,'utf8');
const start = '// BEGIN GENERATED RELEASE';
const end = '// END GENERATED RELEASE';
const pattern = /\/\/ BEGIN GENERATED RELEASE[\s\S]*?\/\/ END GENERATED RELEASE/;
if (!pattern.test(source)) throw Error('Missing generated release block');
const revisionMatch = readFileSync(new URL('js/app.js',root),'utf8').match(/^const APP_REVISION = ([1-9][0-9]*);$/m);
const revision = revisionMatch ? Number(revisionMatch[1]) : 0;
if (!Number.isSafeInteger(revision) || revision <= 0) throw Error('Missing or invalid literal APP_REVISION');
// A copied preview may have an older literal even when every byte hash is
// internally consistent. Require agreement with the durable latest candidate
// and, when provided, the explicitly intended revision before writing hashes.
const candidates=[...readFileSync(new URL('NEXT_SESSION.md',root),'utf8').matchAll(/\bCandidate ([1-9][0-9]*)\b/g)].map(match=>Number(match[1]));
const latest=Math.max(...candidates);
if(!Number.isSafeInteger(latest)||latest!==revision)throw Error('Documented candidate revision '+latest+' does not match APP_REVISION '+revision);
const expectedArgs=process.argv.slice(2).filter(arg=>arg.startsWith('--expected-revision'));
if(expectedArgs.length){
  const expected=expectedArgs.length===1?/^--expected-revision=([1-9][0-9]*)$/.exec(expectedArgs[0]):null;
  const number=expected?Number(expected[1]):0;
  if(!Number.isSafeInteger(number)||number<=0)throw Error('Invalid expected revision');
  if(number!==revision)throw Error('Expected candidate revision '+number+' does not match APP_REVISION '+revision);
}
const required = source.match(/const REQUIRED = (\[[^;]+\]);/);
if (!required) throw Error('Missing required asset array');
const paths = JSON.parse(required[1].replaceAll("'",'"'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const names = [...new Set([...paths, './data/food.json', ...Object.values(COCKTAIL_BUILD_SHEETS).map(sheet=>sheet.href)].map(path => path==='./'?'index.html':path.replace(/^\.\//,'')))].sort();
const hashes = Object.fromEntries(names.map(path=>[path,hash(readFileSync(new URL(path,root)))]));
const release = hash(source.replace(pattern,'// generated release') + JSON.stringify(hashes));
const block = `${start}\nconst RELEASE_ID = '${release.slice(0,24)}';\nconst RELEASE_REVISION = ${revision};\nconst RELEASE_HASHES = ${JSON.stringify(hashes,null,2)};\n${end}`;
const output = source.replace(pattern,block);
// The public QA fixture is not an offline core asset. Key its static module
// URL to the same intended application revision so an older HTTP-cached
// probe cannot silently omit freshly deployed geometry checks.
const fixtureFile=new URL('tests/browser/layout.html',root),fixture=readFileSync(fixtureFile,'utf8');
const probePattern=/layout-probe\.mjs\?v=81&revision=([1-9][0-9]*)/g;
if([...fixture.matchAll(probePattern)].length!==1)throw Error('Missing or duplicate QA fixture probe revision');
const fixtureOutput=fixture.replace(probePattern,'layout-probe.mjs?v=81&revision='+revision);
if (process.argv.includes('--check')) {
  if (source !== output) { console.error('Release hashes are stale. Run node scripts/update-release-hashes.mjs.'); process.exitCode=1; }
  if (fixture !== fixtureOutput) { console.error('QA fixture import revision is stale. Run node scripts/update-release-hashes.mjs.'); process.exitCode=1; }
  if (source===output&&fixture===fixtureOutput){console.log(`Release hashes verified for ${names.length} assets.`);console.log('QA fixture import revision verified: '+revision);}
} else {
  writeFileSync(file,output);
  if(fixture!==fixtureOutput)writeFileSync(fixtureFile,fixtureOutput);
  console.log(`Generated release ${release.slice(0,24)} for ${names.length} assets.`);
  console.log('QA fixture import revision set: '+revision);
}
