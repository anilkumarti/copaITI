// Runs after `next build`. Fails the build if a page refers to a client component that is missing from the bundle,
// so a broken page stops the deployment instead of reaching students.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const server = join(root, '.next', 'server');
const files = readdirSync(server, { recursive: true }).map(String).filter((f) => f.endsWith('.js'));

const bundled = new Set(); // every component file the browser bundles know about
const used = new Map(); // component file -> one server file that refers to it
for (const f of files) {
  const text = readFileSync(join(server, f), 'utf8');
  if (f.endsWith('_client-reference-manifest.js')) {
    const manifest = JSON.parse(text.slice(text.indexOf(']={') + 2).replace(/;\s*$/, ''));
    for (const key of Object.keys(manifest.clientModules)) bundled.add(key);
  } else {
    // registerClientReference(function(){...},"/path/to/Component.tsx","default")
    for (const m of text.matchAll(/"((?:[^"\\]|\\.)+\.(?:tsx|ts|jsx|js))","[^"]*"\)/g)) {
      const path = JSON.parse(`"${m[1]}"`);
      if (path.startsWith(root) && !path.includes('node_modules')) used.set(path, f);
    }
  }
}

if (used.size === 0 || bundled.size === 0) {
  console.error('check-build: found no client components to check. The build output format may have changed; update scripts/check-build.mjs.');
  process.exit(1);
}
const missing = [...used].filter(([path]) => !bundled.has(path));
if (missing.length > 0) {
  for (const [path, f] of missing) console.error(`check-build: ${relative(root, path)} is missing from the browser bundle (used by ${f}).`);
  process.exit(1);
}
console.log(`check-build: all ${used.size} client components are in the bundle.`);
