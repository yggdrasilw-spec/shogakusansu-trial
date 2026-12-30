"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const [packFile, linksFile = "data/resource-catalog/sansu-db-links.js", appFile] = process.argv.slice(2);
assert.ok(packFile, "Pass the browser-pack.json path");
const { topics } = JSON.parse(fs.readFileSync(packFile, "utf8"));
const { units, steps, exerciseSteps, appUrl, dbUrl, gradeOneGoals, gradeOneGoal } = require(path.resolve(linksFile));
const grades = {"make-same-number":1,"which-subtraction-part":1,"which-equation-part":1,"stat-study-steps":5,"stat-questions":5,"fair-study-plan":5,"stat-record-analysis":5,"keep-count":1,"what-measure":1,"parentheses-box":2,"subtraction-check":4,"choose-operation":2,"g3-group-products":3,"g3-metric-compare":3,"g4-buy-now":4,"g4-every-box":4,"g4-build-general-rule":4,"g4-combined-chart":4,"g5-compare-converted":5,"g5-choose-unit":5,"g5-ratio-two-bases":5,"g6-fraction-laws":6,"g6-study-conditions":6,"g3-substitute":3,"g3-motif":3,"g4-fraction-build":4,"g2-sort-groups":2,"g2-inverse-parts":2,"share-equally":1,"relative-place":1,"g4-tile":4,"split-division":3,"soroban-g3":3,"soroban-g4":4,"prism-volume":6,"ratio":6,"box-volume":5,"prisms-cylinders":5,"multiples":4,"calculation-rules":4,"angle-size":4,"rounding":4,"times-comparison":3,"bar-table":3,"large-division":3,"large-number":3,"circle-area":6,"shape-symmetry":6,"percentage-ratio":5,"number-representations":5,"unit-speed":5,"polygon-area":5,"solid-space":4,"division-column":4,"fraction-multiply":6,"fraction-divide":6,"congruence":5,"circle-perimeter":5,"division-remainder":3,"unknown-equation":3,"parallel-shapes":4,"area-measure":4,"decimal-times":5,"shape-angles":5,"division":3,"written-multiply":3,"written":3,"multiply":3,"time-calc":3,"measure-length":3,"weight":3,"circle":3,"triangle":3,"strategy":2,"time":2,"long-length":2,"ruler":2,"water":2,"box":2,"rectangle":2,"kuku":2,"half":1,"minutes":1,"numbers":1,"column":2,"place":2,"place4":2,"diagram":2,"graph":2,"prep":2,"review":2,"fraction":2,"queue":1,"shape":1,"group":1,"ordinal":1,"combine":1,"sort":1,"early-tens":1,"three":1,"capacity":1,"carry":1,"borrow":1,"remain":1,"length":1,"solid":1,"sugoroku":1,"make-ten":1,"take-ten":1,"ten-bridge":1,"review-one":1,"review-three":3,"decimal-meaning":3,"decimal-add-sub":3,"fraction-three":3,"change-patterns":4,"large-numbers":4,"line-graph":4,"number-groups":5,"average":5,"part-graphs":5,"match-patterns":5,"simple-proportion":5,"scale-drawings":6,"counting-cases":6,"proportional-change":6,"data-investigation":6,"comma-place":4,"g5-wari":5,"g5-tile":5,"day-span":2,"case-repair":6,"decimal-place":4,"grade-four-decimal-add-sub":4,"decimal-multiply":4,"decimal-divide":4,"decimal-structure":5,"decimal-multiplication":5,"decimal-division":5,"fraction-add-subtract":5,"approximate-measures":6,"fraction-multiples":6,"letter-expressions":6,"review-six":6,"graph-perspective":2,"cross-classification":4,"record-context":3,"fraction-meaning":4,"fraction-add-sub":4,"concept-bridges":4,"compare-conditions":6,"fraction-distributive":6,"paired-bars":3,"g2-factor-pairs":2,"g2-tiling":2,"measure-tiles":1,"cover-colour":1,"make-units":2,"equation-scene":1,"g2-equal-jumps":2,"g2-add-estimate":2,"g2-number-range":2,"g2-group-count":2,"g2-hundreds-rest":2,"grade-three-operations":3};
// G3 multiplication revisits these specific grade 2 skills before applying them.
const multiplyPrerequisites = new Set(["tb-o2-mul-meaning","tb-o2-mul-expression","tb-x2-mul-expression-read","tb-o2-mul-properties","tb-o2-mul-exchange","tb-o2-tens-mul"]);
const fractionPrerequisites = new Set(["c-unit", "c-same"]);
const writtenPrerequisites = new Set(["s2-add-column","tb-o2-addsub-3simple","tb-x2-word-op-choice"]);
const canonicalFile = path.resolve(__dirname, "../concept-map/index.json");
const canonicalIds = fs.existsSync(canonicalFile)
  ? new Set(JSON.parse(fs.readFileSync(canonicalFile, "utf8")).nodes
    .filter(node => node.active && node.kind === "concept").map(node => node.id))
  : null;

if (appFile) assert.deepEqual(fs.readFileSync(linksFile), fs.readFileSync(appFile), "Registry differs from the app");
assert.ok(steps.length > 0);
assert.equal(new Set(steps.map(([route]) => route)).size, steps.length);
for (const [route, label, ...ids] of steps) {
  const [unit] = route.split("/");
  assert.match(route, /^[a-z][a-z0-9-]*\/[1-9][0-9]*$/);
  assert.ok(grades[unit] && units[unit] && typeof label === "string" && label.trim() && ids.length, route);
  for (const id of ids) {
    const code=Object.keys(gradeOneGoals||{}).find(code=>gradeOneGoals[code].route===route&&gradeOneGoals[code].topic===id);
    const goal=code&&gradeOneGoal(code,id);
    const topic = topics[goal?.dbTopic||id];
    assert.ok(topic && (topic.grade === grades[unit] ||
      (route === "division/1" && topic.grade === 1 && id === "tb-n1-equal-share") ||
      (unit === "multiply" && topic.grade === 2 && multiplyPrerequisites.has(id)) ||
      (unit === "written" && topic.grade === 2 && writtenPrerequisites.has(id)) ||
      (unit === "written-multiply" && topic.grade === 2 && id === "s2-add-column") ||
      ((unit === "fraction-meaning" || unit === "fraction-add-sub") && topic.grade === 3 && fractionPrerequisites.has(id))), route + " -> " + id);
    if (canonicalIds) assert.ok(canonicalIds.has(topic.owner), topic.owner);
    assert.equal(new URL(appUrl(route, id)).hash, "#" + route);
    assert.equal(new URL(dbUrl(route, id)).searchParams.get("topic"), goal?.dbTopic||id);
  }
}
console.log("Validated " + steps.length + " links (" + exerciseSteps.length + " exercise stages) across " + new Set(steps.flatMap(row => row.slice(2))).size + " DB topics.");
