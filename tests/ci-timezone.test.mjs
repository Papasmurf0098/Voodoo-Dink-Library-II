import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const workflow=readFileSync(new URL('../.github/workflows/validate.yml',import.meta.url),'utf8');
test('CI explicitly exercises both mandated test time zones while retaining both Node versions and complete checks',()=>{
 assert.match(workflow,/name:\s*test \(\$\{\{ matrix\.node \}\}\)/);
 assert.match(workflow,/node:\s*'22'\s+timezone:\s*America\/New_York/);
 assert.match(workflow,/node:\s*'24'\s+timezone:\s*UTC/);
 assert.match(workflow,/TZ:\s*\$\{\{ matrix\.timezone \}\}/);
 assert.match(workflow,/Intl\.DateTimeFormat\(\)\.resolvedOptions\(\)\.timeZone/);
 assert.match(workflow,/actual!==process\.env\.TZ/);
 assert.match(workflow,/run: npm ci --ignore-scripts/);
 assert.match(workflow,/run: npm run check/);
 assert.match(workflow,/run: git diff --check/);
});
