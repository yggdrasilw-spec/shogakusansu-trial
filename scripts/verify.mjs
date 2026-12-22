import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root,'docs/manifest.json')));
const digest = raw => crypto.createHash('sha256').update(raw).digest('hex');
// Catalog additions are checked below. Keep the broader regression reports tied
// to the artifact actually exercised, and allow this registry alone to differ.
let reportArtifact = manifest.artifact_sha256;
if (manifest.verification_registry_base) {
  const registry = 'sansu-db-links.js';
  const previous = manifest.verification_registry_base;
  assert.deepEqual(Object.keys(previous.descriptor).sort(), ['bytes', 'sha256']);
  assert.ok(manifest.files[registry]);
  const previousFiles = { ...manifest.files, [registry]: previous.descriptor };
  const canonical = Object.fromEntries(Object.entries(previousFiles).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([name, { bytes, sha256 }]) => [name, { bytes, sha256 }]));
  assert.equal(digest(JSON.stringify(canonical) + '\n'), previous.artifact_sha256);
  reportArtifact = previous.artifact_sha256;
}
for (const [name, descriptor] of Object.entries(manifest.verification)) {
  const bytes = fs.readFileSync(path.join(root,name));
  assert.equal(digest(bytes),descriptor.sha256);
  const report = JSON.parse(bytes);
  assert.equal(report.status,'pass');assert.equal(report.artifact_sha256,reportArtifact);
}
const browser = JSON.parse(fs.readFileSync(path.join(root,'verification.json')));
assert.equal(browser.topics.length,281);assert.equal(new Set(browser.topics.map(t=>t.topic)).size,281);
assert.ok(browser.topics.every(t=>t.question&&t.support&&t.correct&&t.result&&t.supported&&t.fits));
assert.equal(browser.errors.length,0);assert.equal(browser.external_requests.length,0);
const understanding=JSON.parse(fs.readFileSync(path.join(root,'understanding-verification.json')));
assert.equal(understanding.status,'pass');assert.ok(understanding.checks.length>=47);assert.equal(understanding.errors.length,0);
assert.ok(browser.checks.filter(c=>c.startsWith('written reasoning connects ')).length===281);
const motion=JSON.parse(fs.readFileSync(path.join(root,'motion-verification.json')));
assert.equal(motion.rows,1411);assert.equal(motion.topics.length,14);assert.ok(motion.checks.length>=155);assert.equal(motion.errors.length,0);
const links = spawnSync(process.execPath, ['scripts/check_sansu_db_links.cjs','docs/browser-pack.json','docs/sansu-db-links.js'], {cwd:root,encoding:'utf8'});
if(links.error)throw links.error;
assert.equal(links.status,0,links.stderr || links.stdout);
console.log(links.stdout.trim());
const python = process.env.QA_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const result = spawnSync(python,['scripts/verify_curriculum_trial.py','--root','docs','--spec','scripts/numeric-spec.json'],{cwd:root,encoding:'utf8'});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr || result.stdout);
console.log(result.stdout.trim());
