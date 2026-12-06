// Prepends 'use client' to the component bundles so they work when imported from
// Next.js App Router server components. tokens and format stay server-safe.
// The source map gets one empty line at the top so it still lines up.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

for (const file of ['dist/index.js', 'dist/portal/index.js']) {
  const src = readFileSync(file, 'utf8');
  if (src.startsWith("'use client'")) continue;
  writeFileSync(file, `'use client';\n${src}`);
  const mapFile = `${file}.map`;
  if (existsSync(mapFile)) {
    const map = JSON.parse(readFileSync(mapFile, 'utf8'));
    map.mappings = `;${map.mappings}`;
    writeFileSync(mapFile, JSON.stringify(map));
  }
}
console.log("directives: 'use client' added to dist/index.js and dist/portal/index.js");
