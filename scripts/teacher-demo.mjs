import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const root = new URL('../', import.meta.url);
const source = new URL('prototype/depth/', root);
const destination = new URL('docs/teacher-demo/', root);
const snapshotFile = new URL('manifest.json', destination);
const {values} = parseArgs({options: {check: {type: 'boolean'}, 'refresh-bank': {type: 'boolean'}}});
assert(!(values.check && values['refresh-bank']), 'Choose --check or --refresh-bank');

const runtimeFiles = [
  'anchor-acceptance.mjs', 'catalog.json', 'choice-bank.mjs', 'choice-flow.mjs', 'choice-ui.mjs', 'choice-words.mjs', 'choice.html', 'courses.mjs', 'early-content.mjs', 'early-lab.mjs', 'early-pictures.mjs',
  'early.html', 'early.mjs', 'engine.mjs', 'evidence-pilot.mjs', 'examples.mjs', 'index.html',
  'island-links.json', 'island-model.mjs', 'island-ui.mjs',
  'mixed.mjs', 'neutral-extra.mjs', 'neutral-probes.mjs', 'neutral-routes.mjs', 'operation-samples.mjs', 'order.mjs', 'practice.mjs', 'q.mjs', 'response-feedback.mjs', 'scenario-policy.mjs', 'stat-contrasts.mjs', 'stories.html', 'stories.mjs',
  'three.html', 'ui.mjs', 'upper-guides.mjs', 'upper-stories.mjs', 'upper-visual.mjs', 'upper.html', 'upper.mjs',
];
const presentationFiles = ['correct-feedback.mjs'];
const checkupSource = new URL('prototype/checkup/', root);
const bankFiles = [
  'bank.json', 'batches.mjs', 'contrast-items.mjs', 'cross-grade.mjs', 'diagram-data.mjs',
  'diagram-svg.mjs', 'engine.mjs', 'foundations.mjs', 'g3-families-02.json',
  'g3-families-03.json', 'g3-families.json', 'g4-families-02.json',
  'g4-families-03.json', 'g4-families-04.json', 'g4-families.json', 'g5-families-02.json',
  'g5-families-03.json', 'g5-families-04.json', 'g5-families.json', 'g6-families-02.json',
  'g6-families-03.json', 'g6-families.json', 'grade3.mjs', 'lower-primary.mjs',
  'lower-priority.mjs', 'next-primary.mjs', 'primary-complete.mjs', 'primary-gaps.mjs',
  'refutation-items.mjs', 'reviewed-choices.mjs',
];
const digest = bytes => ({bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex')});
const inspect = (url, names) => Object.fromEntries(names.map(name => [name, digest(readFileSync(new URL(name, url)))]));
const bankDirectory = new URL('checkup/', destination);
const runtimeDirectory = new URL('depth/', destination);
const previous = existsSync(snapshotFile) ? JSON.parse(readFileSync(snapshotFile, 'utf8')) : null;

if (!values.check) {
  mkdirSync(bankDirectory, {recursive: true});
  mkdirSync(runtimeDirectory, {recursive: true});
  if (!previous || values['refresh-bank']) {
    for (const file of bankFiles) {
      const bytes = readFileSync(new URL('prototype/checkup/' + file, root));
      assert.ok(bytes.equals(readFileSync(new URL('docs/checkup/' + file, root))), 'Published bank parity: ' + file);
      writeFileSync(new URL(file, bankDirectory), bytes);
    }
  } else {
    assert.deepEqual(inspect(bankDirectory, bankFiles), previous.bank, 'Demo question snapshot changed');
  }
  for (const file of presentationFiles) writeFileSync(new URL(file, bankDirectory), readFileSync(new URL(file, checkupSource)));
  for (const file of runtimeFiles) writeFileSync(new URL(file, runtimeDirectory), readFileSync(new URL(file, source)));
  writeFileSync(new URL('index.html', destination), readFileSync(new URL('teacher.html', source)));
  const manifest = {version: 1, bank: inspect(bankDirectory, bankFiles), presentation: inspect(bankDirectory, presentationFiles), depth: inspect(runtimeDirectory, runtimeFiles)};
  writeFileSync(snapshotFile, JSON.stringify(manifest, null, 2) + '\n');
}

const manifest = JSON.parse(readFileSync(snapshotFile, 'utf8'));
assert.equal(manifest.version, 1);
assert.deepEqual(readdirSync(destination).sort(), ['checkup', 'depth', 'index.html', 'manifest.json']);
assert.deepEqual(readdirSync(bankDirectory).sort(), [...bankFiles, ...presentationFiles].sort());
assert.deepEqual(readdirSync(runtimeDirectory).sort(), [...runtimeFiles].sort());
assert.deepEqual(inspect(bankDirectory, bankFiles), manifest.bank);
assert.deepEqual(inspect(bankDirectory, presentationFiles), manifest.presentation);
assert.deepEqual(inspect(checkupSource, presentationFiles), manifest.presentation);
assert.deepEqual(inspect(runtimeDirectory, runtimeFiles), manifest.depth);
assert.deepEqual(inspect(source, runtimeFiles), manifest.depth);
assert.ok(readFileSync(new URL('index.html', destination)).equals(readFileSync(new URL('teacher.html', source))));
console.log('Teacher demo verified: ' + bankFiles.length + ' question assets and ' + (runtimeFiles.length + 1) + ' entry/runtime files.');
