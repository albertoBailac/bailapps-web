import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(root, process.argv[2] ?? 'dist');
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };

function allFiles(dir) {
  return readdirSync(dir).flatMap(name => {
    const entry = path.join(dir, name);
    return statSync(entry).isDirectory() ? allFiles(entry) : [entry];
  });
}

const htmlFiles = allFiles(dist).filter(f => f.endsWith('.html'));
check(htmlFiles.length === 6, `Expected 6 HTML pages, got ${htmlFiles.length}`);
const expected = [
  'index.html', 'es/index.html', 'focuslab/index.html',
  'es/focuslab/index.html', 'notes/index.html', 'es/notas/index.html',
  'assets/site.css', 'assets/focus-timer.js', 'assets/favicon.svg',
  'assets/cv/alberto-bailac-moreno-en.pdf',
  'assets/cv/alberto-bailac-moreno-es.pdf',
];
for (const name of expected) check(existsSync(path.join(dist, name)), `Missing ${name}`);

let checkedReferences = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const label = path.relative(dist, file);
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
  check(ids.length === new Set(ids).size, `Duplicate id in ${label}`);
  check(/<html[^>]+lang=["'](en|es)["']/.test(html), `Missing language in ${label}`);
  check(/<title>[^<]+<\/title>/.test(html), `Missing title in ${label}`);
  const refs = [...html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)].map(m => m[1]);
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
    const [targetRaw, fragmentRaw] = ref.split('#', 2);
    if (!targetRaw) {
      if (fragmentRaw) check(ids.includes(fragmentRaw), `Unknown #${fragmentRaw} in ${label}`);
      continue;
    }
    const target = decodeURIComponent(targetRaw.split('?')[0]);
    const resolved = target.startsWith('/')
      ? path.resolve(dist, '.' + target)
      : path.resolve(path.dirname(file), target);
    check(resolved.startsWith(dist + path.sep) || resolved === dist, `Outside dist: ${label} -> ${ref}`);
    check(existsSync(resolved), `Broken link: ${label} -> ${ref}`);
    if (fragmentRaw && existsSync(resolved) && resolved.endsWith('.html')) {
      const targetHTML = readFileSync(resolved, 'utf8');
      check([...targetHTML.matchAll(/\bid=["']([^"']+)["']/g)].some(m => m[1] === fragmentRaw),
        `Unknown anchor: ${label} -> ${ref}`);
    }
    checkedReferences++;
  }
}

const wrangler = JSON.parse(readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8'));
check(wrangler.name === 'bailapps', 'Worker name must be bailapps');
check(wrangler.assets?.directory === './dist', 'Static asset directory must be ./dist');

if (errors.length) {
  console.error(errors.map(e => `- ${e}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`BAILAPPS site OK: ${htmlFiles.length} pages, ${checkedReferences} local references verified.`);
}
