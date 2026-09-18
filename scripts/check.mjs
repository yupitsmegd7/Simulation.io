import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const files = [];
async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = resolve(directory, entry.name);
    assert(!entry.isSymbolicLink(), `Unexpected symbolic link: ${file}`);
    if (entry.isDirectory()) await collect(file);
    else files.push(file);
  }
}
await collect(root);

for (const name of ['index.html', 'drone.html', 'rover.html', 'football.html', 'valley.html']) {
  assert(files.includes(resolve(root, name)), `Missing entry page: ${name}`);
}

let scripts = 0;
let pages = 0;
let references = 0;
async function checkReference(file, value) {
  if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) return;
  const path = decodeURIComponent(value.split(/[?#]/, 1)[0]);
  assert(!path.startsWith('/'), `${file}: use a relative URL for subpath hosting: ${value}`);
  const target = resolve(dirname(file), path);
  const inside = relative(root, target);
  assert(inside !== '..' && !inside.startsWith('../') && !isAbsolute(inside), `${file}: asset leaves dist: ${value}`);
  const info = await stat(target).catch(() => null);
  assert(info, `${file}: missing asset ${value}`);
  if (info.isDirectory()) {
    assert((await stat(resolve(target, 'index.html')).catch(() => null))?.isFile(), `${file}: missing directory index: ${value}`);
  }
  references++;
}

for (const file of files) {
  const extension = extname(file);
  if (extension === '.js') {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || `Cannot check ${file}`);
    scripts++;
  } else if (extension === '.html') {
    const content = await readFile(file, 'utf8');
    assert(/<!doctype html>/i.test(content), `${file}: missing HTML doctype`);
    const ids = [...content.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${file}: duplicate HTML IDs`);
    for (const match of content.matchAll(/\b(?:src|href)\s*=\s*["']([^"']*)["']/g)) {
      await checkReference(file, match[1]);
    }
    pages++;
  } else if (extension === '.css') {
    const content = await readFile(file, 'utf8');
    for (const match of content.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)) {
      await checkReference(file, match[1]);
    }
  }
}

console.log(`Passed: ${pages} pages, ${scripts} JavaScript files, ${references} local references.`);
console.log('Browser rendering and interaction checks must be performed separately.');
