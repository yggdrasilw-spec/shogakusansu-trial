const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { parseArgs } = require('node:util');
const { routes, apps } = require('./ui-regression-routes.cjs');

const { values } = parseArgs({
  options: {
    mode: { type: 'string', default: 'static' },
    'math-root': { type: 'string' },
    'practice-root': { type: 'string' },
    'feedback-root': { type: 'string' },
    'changed-from': { type: 'string' },
    'changed-practice-from': { type: 'string' },
    route: { type: 'string', multiple: true },
    artifacts: { type: 'string' },
    list: { type: 'boolean' },
  },
});

const roots = {
  math: path.resolve(values['math-root'] || path.join(__dirname, '..')),
  practice: values['practice-root'] && path.resolve(values['practice-root']),
  feedback: values['feedback-root'] && path.resolve(values['feedback-root']),
};
const { mode } = values;
assert(['static', 'smoke', 'full'].includes(mode), 'Choose --mode static, smoke or full');
for (const id of values.route || []) assert(routes.some(route => route.id === id), 'Unknown route: ' + id);
if (values['changed-practice-from']) assert(roots.practice, '--changed-practice-from requires --practice-root');

function changedFiles(root, ref) {
  if (!ref) return [];
  const result = spawnSync('git', ['diff', '--name-only', '--no-renames', '-z', ref, '--'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || String(result.error));
  const untracked = spawnSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' });
  assert.equal(untracked.status, 0, untracked.stderr || String(untracked.error));
  return (result.stdout + untracked.stdout).split('\0').filter(Boolean);
}

function matches(route, changes, app) {
  return changes.some(file => route.paths?.[app]?.some(prefix => file.startsWith(prefix)));
}

const changes = {
  math: changedFiles(roots.math, values['changed-from']),
  practice: changedFiles(roots.practice, values['changed-practice-from']),
};
const isChangedRun = Boolean(values['changed-from'] || values['changed-practice-from']);
const gated = routes.filter(route => !route.manual);
const relevant = gated.filter(route => matches(route, changes.math, 'math') || matches(route, changes.practice, 'practice'));
const hasUnmappedChange = Object.keys(changes).some(app =>
  changes[app].some(file => !gated.some(route => matches(route, [file], app))));
const selected = values.route
  ? routes.filter(route => values.route.includes(route.id))
  : isChangedRun
    ? gated.filter(route => relevant.includes(route) || (hasUnmappedChange && route.smoke))
    : gated.filter(route => mode === 'full' || route.smoke);

function validateApp(app, root) {
  const html = fs.readFileSync(path.join(root, app.entry), 'utf8');
  const ids = Array.from(html.matchAll(/\bdata-edu-feedback\s*=\s*["']([^"']+)["']/g), match => match[1]);
  assert.deepEqual(ids, [app.feedback], app.entry + ' feedback mount');
  const loaders = Array.from(html.matchAll(/<script\b[^>]*\bdata-edu-feedback-loader(?:[\s=>])[^>]*>/g), match => match[0]);
  assert.equal(loaders.length, 1, app.entry + ' feedback loader');
  assert.match(loaders[0], /\bsrc=["']https:\/\/yggdrasilw-spec\.github\.io\/sonohoka\/edu-feedback\/v1\/feedback\.mjs["']/,
    app.entry + ' feedback module');
}

for (const [app, config] of Object.entries(apps)) {
  if (roots[app]) validateApp(config, roots[app]);
}
const names = new Set();
for (const route of routes) {
  assert(!names.has(route.id), 'Duplicate route ' + route.id);
  names.add(route.id);
  for (const app of [route.app, ...(route.requires || [])]) assert(app in roots, 'Unknown app: ' + app);
  if (route.local) assert(fs.existsSync(path.join(__dirname, route.local)), 'Missing local suite: ' + route.local);
  if (roots[route.app] && route.script) assert(fs.existsSync(path.join(roots[route.app], route.script)),
    'Missing suite: ' + route.script);
}
console.log('Static contracts passed for ' + Object.keys(apps).filter(app => roots[app]).join(', '));
if (values.list) {
  for (const route of selected) console.log(route.id);
  process.exit(0);
}
if (mode === 'static') process.exit(0);
if (!selected.length) console.log('No changed routes.');

const artifacts = values.artifacts && path.resolve(values.artifacts);
const env = {
  ...process.env,
  QA_OFFLINE: '1',
  LECTURE_PRACTICE_ROOT: roots.practice,
  CHECKUP_PUBLICATION_ROOT: path.join(roots.math, 'docs'),
  UI_REGRESSION_MATH_ROOT: roots.math,
  UI_REGRESSION_PRACTICE_ROOT: roots.practice,
  UI_REGRESSION_ARTIFACTS: artifacts,
  UI_REGRESSION_FEEDBACK_ROOT: roots.feedback,
};
if (env.PLAYWRIGHT_MODULE && path.isAbsolute(env.PLAYWRIGHT_MODULE)) {
  env.NODE_PATH = [path.dirname(env.PLAYWRIGHT_MODULE), env.NODE_PATH].filter(Boolean).join(path.delimiter);
}
let failed = 0;
let skipped = 0;
for (const route of selected) {
  const missing = [route.app, ...(route.requires || [])].filter(app => !roots[app]);
  if (missing.length) {
    const required = values.route || mode === 'full' || isChangedRun;
    console[required ? 'error' : 'log'](route.id + ': missing checkout ' + missing.join(', '));
    if (required) failed += 1;
    else skipped += 1;
    continue;
  }
  const script = route.script ? path.join(roots[route.app], route.script) :
    path.join(__dirname, route.local || 'ui-regression-layout.cjs');
  const start = Date.now();
  const result = spawnSync(process.execPath, [script], {
    cwd: roots[route.app], env: { ...env, UI_REGRESSION_APP: route.app }, stdio: 'inherit', timeout: 240_000,
  });
  if (result.status !== 0) {
    failed += 1;
    console.error(route.id + ': FAIL ' + (result.error?.message || result.signal || result.status));
  } else {
    console.log(route.id + ': PASS (' + Math.round((Date.now() - start) / 1000) + 's)');
  }
}
console.log('Browser routes: ' + (selected.length - failed - skipped) + ' passed, ' + failed + ' failed, ' + skipped + ' skipped');
process.exitCode = failed ? 1 : 0;
