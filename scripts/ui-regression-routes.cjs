// Paths are repository-relative prefixes. Keep app-wide shell and shared-code
// dependencies on the routes that use them, including cross-app dependencies.
const lecture = ['tutor-lab/', 'docs/tutor-lab/'];
const diagnostic = ['docs/index.html', 'docs/checkup/', 'docs/topics/', 'docs/relearning-ui.js', 'prototype/'];
const practice = ['index.html', 'action-guide.', 'learning-audio.js', 'app.', 'styles.', 'db-links.js', 'js/', 'data/', 'styles/', 'css/'];

module.exports = {
  apps: {
    math: { entry: 'docs/index.html', feedback: 'edu-app-72' },
    practice: { entry: 'index.html', feedback: 'sansu-hitotsuzutsu' },
  },
  routes: [
    { id: 'layout', app: 'math', smoke: true, paths: { math: [...lecture, 'scripts/ui-regression'] } },
    { id: 'practice-layout', app: 'practice', smoke: true, paths: { practice },
      local: 'ui-regression-layout.cjs' },
    { id: 'feedback', app: 'math', requires: ['practice', 'feedback'], local: 'ui-regression-feedback.cjs',
      paths: { math: ['docs/index.html'], practice: ['index.html'] } },
    { id: 'lesson-labels', app: 'math', script: 'tutor-lab/fact-browser.cjs',
      paths: { math: lecture } },
    { id: 'topic-handoff', app: 'math', smoke: true, script: 'tutor-lab/topic-handoff-browser.cjs',
      paths: { math: [...lecture, ...diagnostic] } },
    { id: 'diagnostic-return', app: 'math', requires: ['practice'], script: 'tutor-lab/checkup-return-browser.cjs',
      paths: { math: [...lecture, ...diagnostic], practice } },
    { id: 'diagnostic-held-return', app: 'math', requires: ['practice'], script: 'tutor-lab/measurelink-checkup.cjs',
      paths: { math: [...lecture, ...diagnostic], practice } },
    { id: 'diagnostic-evidence', app: 'math', script: 'prototype/checkup-recovery-browser.cjs',
      paths: { math: diagnostic } },
    { id: 'teacher-demo-grades', app: 'math', script: 'prototype/depth/all-grades-browser.mjs',
      paths: { math: ['prototype/depth/', 'docs/teacher-demo/', 'scripts/teacher-demo.mjs'] } },
    { id: 'checkup-correct-feedback', app: 'math', script: 'prototype/depth/correct-feedback-browser.mjs',
      paths: { math: ['prototype/checkup/correct-feedback.mjs', 'prototype/checkup/ui.mjs', 'prototype/depth/correct-feedback-browser.mjs', 'docs/checkup/', 'docs/teacher-demo/'] } },
    { id: 'teacher-demo-evidence', app: 'math', script: 'prototype/depth/evidence-browser.mjs',
      paths: { math: ['prototype/depth/evidence-', 'prototype/depth/stat-contrasts', 'prototype/depth/choice-ui', 'prototype/depth/choice-bank', 'docs/teacher-demo/depth/evidence-'] } },
    { id: 'teacher-demo-choice-bank', app: 'math', script: 'prototype/depth/choice-bank-browser.mjs',
      paths: { math: ['prototype/depth/choice', 'docs/teacher-demo/depth/choice', 'docs/teacher-demo/checkup/', 'scripts/teacher-demo.mjs'] } },
    { id: 'teacher-demo-choice', app: 'math', script: 'prototype/depth/choice-release-browser.mjs',
      paths: { math: ['prototype/depth/choice', 'prototype/depth/island', 'docs/teacher-demo/', ...lecture] } },
    { id: 'learning-guide', app: 'practice', smoke: true, script: 'tests/neutral-learning-guide-browser.cjs',
      paths: { practice } },
    { id: 'supported-retry', app: 'practice', script: 'tests/measure-exchange-support-browser.cjs', paths: { practice } },
    { id: 'hint-close', app: 'practice', script: 'tests/support-close-browser.cjs', paths: { practice } },
    { id: 'independent-retry', app: 'practice', script: 'tests/story-operation-browser.cjs', paths: { practice } },
    { id: 'solve-again', app: 'practice', script: 'tests/practice-retry-browser.cjs', paths: { practice } },
    { id: 'reading', app: 'practice', script: 'tests/counting-speech-browser.cjs', paths: { practice } },
    { id: 'question-reading', app: 'practice', manual: true, script: 'tests/question-speech-browser.cjs' },
    { id: 'ordinal-place', app: 'practice', script: 'tests/ordinal-place-p1-browser.cjs', paths: { practice } },
  ],
};
