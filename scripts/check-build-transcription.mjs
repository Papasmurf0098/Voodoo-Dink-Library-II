// Optional local source check. Requires Poppler pdftotext; no runtime dependency.
// The PDF's left column occasionally wraps beside an unrelated fun-fact column.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { COCKTAIL_BUILD_SHEETS } from '../js/build-sheets.js';

const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}_]/gu, '');
let checked = 0, missing = 0;
for (const [id,sheet] of Object.entries(COCKTAIL_BUILD_SHEETS)) {
  const path = fileURLToPath(new URL('../' + sheet.href, import.meta.url));
  const extract = flag => execFileSync('pdftotext', [flag,path,'-'], {encoding:'utf8',stdio:['ignore','pipe','ignore']});
  const layout = extract('-layout');
  const raw = extract('-raw');
  const left = layout.split(/\r?\n/).map(line => line.trim().split(/ {4,}(?=\S)/,1)[0]).join('\n');
  const searchable = [layout,raw,left].map(normalize);
  for (const [field, lines] of Object.entries(sheet.text)) {
    if (field === 'kind') continue;
    for (const line of lines) {
      checked++;
      if (!searchable.some(source => source.includes(normalize(line)))) {
        missing++;
        console.error(id,field,line);
      }
    }
  }
}
console.log(`Matched ${checked-missing}/${checked} transcribed lines against their own PDF (normalized text; not a visual-layout test).`);
if (missing) process.exitCode=1;
