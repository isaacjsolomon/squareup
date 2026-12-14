import test from 'node:test';
import assert from 'node:assert/strict';
import {compareReleaseHTML} from '../scripts/verify-release-html.mjs';
const html='<!doctype html><html><body><script>window.theme="light";</script></body></html>';
const beacon='<!-- Cloudflare Pages Analytics --><script defer src=\'https://static.cloudflareinsights.com/beacon.min.js\' data-cf-beacon=\'{"token": "example"}\'></script>';
const inject=(tag,source=html)=>source.replace('</body>',tag+'</body>');
test('unchanged release passes',()=>assert.ok(compareReleaseHTML(html,html)));
test('trailing whitespace passes',()=>assert.ok(compareReleaseHTML(html+'\n\n',html)));
test('known Cloudflare Pages analytics passes',()=>assert.ok(compareReleaseHTML(inject(beacon),html)));
test('modified application content fails even with analytics',()=>assert.equal(compareReleaseHTML(inject(beacon,html.replace('light','dark')),html),false));
test('unknown script fails',()=>assert.equal(compareReleaseHTML(inject(beacon.replace('static.cloudflareinsights.com','other.example')),html),false));
test('extra script fails',()=>assert.equal(compareReleaseHTML(inject(beacon+'<script>unrelated()</script>'),html),false));
test('duplicate injection fails',()=>assert.equal(compareReleaseHTML(inject(beacon+beacon),html),false));
test('different release marker fails',()=>assert.equal(compareReleaseHTML(html.replace('<body>','<body>old'),html),false));

test('Cloudflare opening and closing analytics comments pass',()=>assert.ok(compareReleaseHTML(inject(beacon+'<!-- Cloudflare Pages Analytics -->'),html)));
test('closing analytics comment does not conceal other changes',()=>assert.equal(compareReleaseHTML(inject(beacon+'<!-- Cloudflare Pages Analytics -->',html.replace('light','dark')),html),false));
test('closing comment does not permit extra scripts',()=>assert.equal(compareReleaseHTML(inject(beacon+'<!-- Cloudflare Pages Analytics --><script>unrelated()</script>'),html),false));
