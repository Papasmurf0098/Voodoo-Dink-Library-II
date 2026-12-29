import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const guide = spawnSync(process.execPath, ['scripts/check-service-guide.mjs'], {stdio:'inherit'});
if (guide.status !== 0) process.exit(guide.status || 1);

const release = spawnSync(process.execPath, ['scripts/update-release-hashes.mjs','--check'], {stdio:'inherit'});
if (release.status !== 0) process.exit(release.status || 1);

const files = ['sw.js', ...readdirSync('js').filter((name) => name.endsWith('.js')).map((name) => `js/${name}`)];
for (const file of files) {
  const check = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  if (check.status !== 0) process.exit(check.status || 1);
}
const result = spawnSync(process.execPath, ['scripts/run-tests.mjs'], { stdio: 'inherit' });
process.exit(result.status ?? 1);
