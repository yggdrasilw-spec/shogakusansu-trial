const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { apps } = require('./ui-regression-routes.cjs');
const server = require(path.join(process.env.UI_REGRESSION_MATH_ROOT, 'tutor-lab/preview.cjs'))();
const moduleURL = 'https://yggdrasilw-spec.github.io/sonohoka/edu-feedback/v1/';

(async () => {
  let browser;
  try {
    await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/';
    browser = await chromium.launch({ channel: 'chrome' });
    for (const [app, entry] of [['math', 'shogakusansu-trial/'], ['practice', 'sansu-hitotsuzutsu/']]) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      try {
        await context.route(/^https?:/, async route => {
          const request = route.request();
          if (request.method() !== 'GET') return route.abort();
          const url = request.url();
          if (url.startsWith(base)) return route.continue();
          if (url.startsWith(moduleURL)) {
            const file = url.slice(moduleURL.length);
            if (/^[a-z-]+\.mjs$/.test(file)) {
              return route.fulfill({
                path: path.join(process.env.UI_REGRESSION_FEEDBACK_ROOT, 'edu-feedback/v1', file),
                contentType: 'text/javascript',
                headers: { 'access-control-allow-origin': '*' },
              });
            }
          }
          return route.abort();
        });
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        await page.goto(base + entry);
        const trigger = page.locator('[data-edu-feedback="' + apps[app].feedback + '"] .trigger').first();
        await trigger.tap();
        const dialog = page.getByRole('dialog');
        await dialog.waitFor();
        assert.equal(await dialog.getByRole('textbox').count(), 1, app + ' feedback textbox');
        assert(await dialog.locator('button.send').isDisabled(), app + ' blank submission disabled');
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert(await trigger.evaluate(button => button.getRootNode().activeElement === button),
          app + ' feedback returns focus to the trigger');
        console.log(app + ': official feedback module, open, empty form disabled, close and focus');
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
