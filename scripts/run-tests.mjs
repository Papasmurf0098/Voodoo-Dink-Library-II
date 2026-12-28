import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { spawnSync } from 'node:child_process';
import { buildTestPlan, testPlanLabel } from './test-plan.mjs';

// Keep every repository test, but bound parallel JSDOM workers. The large
// workflow suites are split over separate processes to release module-cache
// memory rather than raising the V8 heap or dropping checks.
const plan=buildTestPlan(readdirSync('tests'),process.env.VOODOO_TEST_SHARD??'');
console.log(testPlanLabel(plan));
const concurrency=Math.max(1,Math.min(4,availableParallelism()));
const result=spawnSync(process.execPath,['--test','--test-concurrency='+concurrency,...plan.files],{stdio:'inherit'});
process.exit(result.status??1);
