import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const entries = ['index.html', 'robotics/index.html'];
const errors = [];
const checked = new Set();
const scriptTypes = new Map();
function fail(message) { errors.push(message); }
function localAsset(page, src) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(src)) return null;
  const clean = src.split(/[?#]/)[0];
  if (!clean) return null;
  const file = path.resolve(root, clean.startsWith('/') ? clean.slice(1) : path.join(path.dirname(page), clean));
  if (!file.startsWith(root + path.sep)) { fail(page + ': asset escapes repo: ' + src); return null; }
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { fail(page + ': missing ' + src); return null; }
  checked.add(file);
  return file;
}
function syntax(code, mode, label) {
  const result = spawnSync(process.execPath, ['--check', '--input-type=' + mode], {input:code,encoding:'utf8',maxBuffer:8*1024*1024});
  if (result.error || result.status !== 0) {
    fail(label + ': ' + (result.error?.message || result.stderr.split('\n').slice(0,6).join('\n')));
  }
}
for (const page of entries) {
  const target = path.join(root, page);
  if (!fs.existsSync(target)) { fail('Missing entry: ' + page); continue; }
  const html = fs.readFileSync(target, 'utf8');
  for (const [name, regex] of [['title', /<title\b/i], ['body', /<body\b/i], ['viewport', /<meta\b[^>]*\bname=["']viewport["']/i]]) {
    if (!regex.test(html)) fail(page + ': missing ' + name);
  }
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attrs = match[1];
    const type = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase() || '';
    if (type && !['module','text/javascript','application/javascript','text/ecmascript','application/ecmascript'].includes(type)) continue;
    const mode = type === 'module' ? 'module' : 'commonjs';
    const src = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
    if (src) {
      const file = localAsset(page, src);
      if (file && /\.(?:m?js|cjs)$/i.test(file)) scriptTypes.set(file + '\0' + mode, {file,mode});
    } else if (match[2].trim()) {
      syntax(match[2], mode, page + ': inline script at offset ' + match.index);
    }
  }
  for (const match of html.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = match[1];
    const rel = attrs.match(/\brel\s*=\s*["']([^"']+)["']/i)?.[1] || '';
    const href = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
    if (href && /(?:^|\s)(?:stylesheet|manifest|icon|apple-touch-icon)(?:\s|$)/i.test(rel)) localAsset(page, href);
  }
  console.log('Checked entry:', page);
}
for (const {file,mode} of scriptTypes.values()) syntax(fs.readFileSync(file,'utf8'),mode,path.relative(root,file));
console.log('Checked local assets:', checked.size, '| External JS syntax checks:', scriptTypes.size);
if (errors.length) { console.error(errors.join('\n\n')); process.exitCode = 1; }
else console.log('Static release checks passed. Browser and authenticated tests are still required.');
