import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root,'docs/manifest.json')));
const digest = raw => crypto.createHash('sha256').update(raw).digest('hex');
// Keep the published full-suite reports tied to their actual baseline. This
// update independently checks the current bytes, numeric rows and guided-return flow.
let reportArtifact = manifest.artifact_sha256;
let reportFiles = {...manifest.files};
// The new beta has its own tests. Historical curriculum reports predate this file.
const tutorCheck=spawnSync(process.execPath,['tutor-lab/publish.cjs'],{cwd:root,encoding:'utf8'});
assert.equal(tutorCheck.status,0,tutorCheck.stderr);
const tutorTests=spawnSync(process.execPath,['--test','tutor-lab/math.test.cjs'],{cwd:root,encoding:'utf8'});
assert.equal(tutorTests.status,0,tutorTests.stdout+tutorTests.stderr);
console.log(tutorCheck.stdout.trim(),tutorTests.stdout.trim().split('\n').slice(-8).join('\n'));
// The narrated lessons and their result link postdate the archived reports.
// Exercise every board, then verify each current linked file before rebinding.
const boards=spawnSync(process.execPath,['tutor-lab/lecture-check.cjs'],{cwd:root,encoding:'utf8'});
assert.equal(boards.status,0,boards.stdout+boards.stderr);
console.log(boards.stdout.trim());
const clips=Object.values(JSON.parse(fs.readFileSync(path.join(root,'tutor-lab/lecture-lines.json'))));
for (const key of ['tutor-lab/index.html','checkup/index.html','checkup/ui.mjs','index.html','relearning-ui.js',...clips.map(c=>'tutor-lab/voice/'+c+'.mp3')]) {
  const data=fs.readFileSync(path.join(root,'docs',key));
  assert.deepEqual(manifest.files[key],{bytes:data.length,sha256:digest(data)});
  if(key.startsWith('tutor-lab/'))delete reportFiles[key];
}
// Verify current checkup observations separately from the older report layers.
const checkup=spawnSync(process.execPath,['--test','prototype/checkup-quality.test.mjs','prototype/checkup-contrast.test.mjs','prototype/checkup-refutation.test.mjs','prototype/checkup-quantity.test.mjs','prototype/checkup-line-read.test.mjs'],{cwd:root,encoding:'utf8'});
assert.equal(checkup.status,0,checkup.stdout+checkup.stderr);
console.log(checkup.stdout.trim().split('\n').slice(-8).join('\n'));
for (const file of ['engine.mjs','batches.mjs','ui.mjs','correct-feedback.mjs','style.css','reviewed-choices.mjs','contrast-items.mjs','refutation-items.mjs','diagram-data.mjs','diagram-svg.mjs']){
  const name='checkup/'+file;
  const bytes=fs.readFileSync(path.join(root,'docs',name));
  assert.deepEqual(manifest.files[name],{bytes:bytes.length,sha256:digest(bytes)});
  assert.ok(bytes.equals(fs.readFileSync(path.join(root,'prototype',name))),name);
}
// The current sound module has its own browser journey and postdates the archived reports.
delete reportFiles['checkup/correct-feedback.mjs'];
delete reportFiles['checkup/reviewed-choices.mjs'];
delete reportFiles['checkup/contrast-items.mjs'];
delete reportFiles['checkup/refutation-items.mjs'];
// Four secondary destinations (lectures 29–31) postdate the frozen 78bb327 registry.
const registryBytes=fs.readFileSync(path.join(root,'docs','sansu-db-links.js'));
assert.deepEqual(manifest.files['sansu-db-links.js'],{bytes:registryBytes.length,sha256:digest(registryBytes)});
reportFiles['sansu-db-links.js']={bytes:94674,sha256:'081f2664a90ac42035ee35659b39bd3c9136a4f54ab37ae2597a3caef2776822'};
// Freeze the pre-beta entry and checkup files at 78bb327 before checking older report layers.
bindReportBase({artifact_sha256:'a237a82aa51705c8b17a01d91efa6f5237e1dba28fc1a31cf54016e697ac0693',files:{
  'checkup/index.html':{bytes:594,sha256:'74fe5ddb8e5d09eb6155358ce8586191c400e668bec8d78a9b195fd85d6c758f'},
  'checkup/engine.mjs':{bytes:34980,sha256:'c0bb6030cf0c6ca849ba7adf47b59e87990eb91b0e103c6daf6198363ed6613e'},
  'checkup/diagram-data.mjs':{bytes:5017,sha256:'708ccfc2bb27883818c36118ebd25e1d76d432067f3dfba76fe89ef20d969a95'},
  'checkup/diagram-svg.mjs':{bytes:8040,sha256:'c2ba17672274ea4cf2ca6699513e6d73b04c100055a0cbdd5d1c28c86c69653c'},
  'checkup/batches.mjs':{bytes:9861,sha256:'7235bbe994bc98178a460ca590fe5de259c9bbad9e1e10f7c31b555de812c11f'},
  'checkup/style.css':{bytes:4212,sha256:'f75adacda7b037d43930cd9740cf198241aac88cbc4c8141d2e330dadd163ebd'},
  'checkup/ui.mjs':{bytes:32000,sha256:'ba94f373662e68f785c3798e010ab2750257deada63d99bdb974643e6a61d5a5'},
  'index.html':{bytes:21350,sha256:'767bda26a6be4403a41c94519f985f1b1b7a8020538189e659413b900341b64b'},
  'relearning.css':{bytes:26532,sha256:'d4f6ddf61fa9b49e2cd20e2dbbaf89314b6fa3ffc870e5f1608fe278fd8d8aad'},
  'relearning-ui.js':{bytes:203364,sha256:'44e771d06ae0d1017d0b68585eb62613e8d76011ca14f0eb131aa4266359af7c'},
}},['index.html','relearning.css','relearning-ui.js','checkup/index.html','checkup/engine.mjs','checkup/batches.mjs','checkup/style.css','checkup/ui.mjs','checkup/diagram-data.mjs','checkup/diagram-svg.mjs']);
// Added after the archived reports. The current manifest and the frozen source
// revision both attest to the bytes of this separately shared asset.
const enclosureCore = 'enclosure-input.js';
if (manifest.files[enclosureCore]) {
  assert.equal(manifest.files[enclosureCore].sha256, '59cdd9c277d466ab3b32101b9ec548ab5b0c299d8683698b452612f62e5201fb');
  delete reportFiles[enclosureCore];
}
function bindReportBase(base, permitted) {
  assert.deepEqual(Object.keys(base.files).sort(), permitted.slice().sort());
  for (const [name, descriptor] of Object.entries(base.files)) {
    assert.deepEqual(Object.keys(descriptor).sort(), ['bytes', 'sha256']);
    assert.ok(reportFiles[name]);
    reportFiles[name] = descriptor;
  }
  const canonical = Object.fromEntries(Object.entries(reportFiles).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([name,{bytes,sha256}]) => [name,{bytes,sha256}]));
  assert.equal(digest(JSON.stringify(canonical) + '\n'), base.artifact_sha256);
  reportArtifact = base.artifact_sha256;
}
if (manifest.verification_registry_base) {
  const {artifact_sha256,descriptor} = manifest.verification_registry_base;
  bindReportBase({artifact_sha256,files:{'sansu-db-links.js':descriptor}},['sansu-db-links.js']);
}
if (manifest.verification_ui_base) bindReportBase(manifest.verification_ui_base, [
  'browser-pack.json','browser-pack-loader.mjs','browser-runtime.mjs','index.html','relearning-ui.js','relearning.css',
]);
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
const guided = spawnSync(process.execPath,['--test','scripts/guided-return.test.mjs'],{cwd:root,encoding:'utf8'});
if(guided.error) throw guided.error;
assert.equal(guided.status,0,guided.stdout + guided.stderr);
console.log(guided.stdout.trim());
const python = process.env.QA_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const topicBase = process.env.QA_TOPIC_ROOT ? ['--topic-base',process.env.QA_TOPIC_ROOT] : [];
// The teacher pilot ships with its own manifest and never enters the curriculum artifact.
const demo=spawnSync(process.execPath,['scripts/teacher-demo.mjs','--check'],{cwd:root,encoding:'utf8'});
if(demo.error) throw demo.error;
assert.equal(demo.status,0,demo.stdout+demo.stderr);
console.log(demo.stdout.trim());
const result = spawnSync(python,['scripts/verify_curriculum_trial.py','--root','docs','--spec','scripts/numeric-spec.json','--verified-teacher-demo',...topicBase],{cwd:root,encoding:'utf8'});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr || result.stdout);
console.log(result.stdout.trim());
