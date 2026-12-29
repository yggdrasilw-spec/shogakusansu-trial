const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const server = require(path.join(process.env.UI_REGRESSION_MATH_ROOT, 'tutor-lab/preview.cjs'))();

const sizes = [[320, 640], [390, 844], [768, 1024], [1280, 720], [1366, 768]];
const app = process.env.UI_REGRESSION_APP;
const artifacts = process.env.UI_REGRESSION_ARTIFACTS;

async function inspect(locator, label, minimum) {
  await locator.scrollIntoViewIfNeeded();
  const measurement = await locator.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const hit = element.ownerDocument.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return {
      width: rect.width, height: rect.height,
      x: rect.x + scrollX, y: rect.y + scrollY,
      fullyVisible: rect.left >= -1 && rect.right <= innerWidth + 1
        && rect.top >= -1 && rect.bottom <= innerHeight + 1,
      receivesPointer: element.contains(hit),
    };
  });
  assert(measurement.width >= minimum && measurement.height >= minimum,
    label + ' target below ' + minimum + ' CSS px: ' + JSON.stringify(measurement));
  assert(measurement.fullyVisible && measurement.receivesPointer,
    label + ' clipped or covered: ' + JSON.stringify(measurement));
  return measurement;
}

async function assertNoHorizontalScroll(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert(overflow <= 1, label + ' horizontal overflow: ' + overflow + ' CSS px');
}

async function snapshot(page, name) {
  if (!artifacts) return;
  await fs.mkdir(artifacts, { recursive: true });
  await page.screenshot({ path: path.join(artifacts, app + '-' + name + '.png'), animations: 'disabled' });
}

async function exercise(browser, base, width, height) {
  const touch = width <= 768;
  const context = await browser.newContext({
    viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce',
  });
  const size = width + 'x' + height;
  await context.route(/^https?:/, route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  async function activate(control) {
    if (touch) return control.tap();
    await control.focus();
    assert(await control.evaluate(element => document.activeElement === element), size + ' focus');
    await page.keyboard.press('Enter');
  }

  try {
    if (app === 'practice') {
      await page.goto(base + 'sansu-hitotsuzutsu/#group/1');
      const first = page.locator('#group-left-0');
      await first.waitFor();
      await assertNoHorizontalScroll(page, size + ' practice');
      const target = await inspect(first, size + ' first counter', 44);
      const next = page.locator('#group-next');
      assert(!await next.isVisible(), size + ' practice next starts gated');
      for (let item = 0; item < 4; item++) {
        await activate(page.locator('#group-left-' + item));
        await activate(page.locator('#group-right-' + item));
      }
      const check = page.locator('#group-check');
      const submission = await inspect(check, size + ' submit', 44);
      await activate(check);
      await next.waitFor();
      await snapshot(page, size + '-practice-confirmed');
      console.log(size + ' practice targets: ' + JSON.stringify({ target, submission }));
      return;
    }
    await page.goto(base + 'shogakusansu-trial/tutor-lab/#watch/ten');
    const next = page.locator('#filmNext');
    const previous = page.locator('#filmPrev');
    const follow = page.locator('#follow a').first();
    const caption = page.locator('#filmCaption');
    await next.waitFor();
    await assertNoHorizontalScroll(page, size + ' lesson start');
    assert(!await follow.isVisible(), size + ' practice starts gated');
    const start = await inspect(next, size + ' next on initial frame', 44);
    const before = await caption.innerText();
    await activate(next);
    assert.notEqual(await caption.innerText(), before, size + ' next must advance the caption');
    await inspect(previous, size + ' previous', 44);
    await activate(previous);
    assert.equal(await caption.innerText(), before, size + ' previous must return to the initial frame');
    await snapshot(page, size + '-lesson-start');

    // Compare adjacent frames, so a deliberate layout change between examples
    // does not get mistaken for the final-frame control moving under a finger.
    for (let frame = 0; frame < 20 && !await next.isDisabled(); frame++) {
      const adjacent = await inspect(next, size + ' next on frame ' + frame, 44);
      await activate(next);
      if (await next.isDisabled()) {
        const end = await next.evaluate(element => {
          const bounds = element.getBoundingClientRect();
          return { x: bounds.x + scrollX, y: bounds.y + scrollY };
        });
        assert(Math.abs(adjacent.x - end.x) <= 4 && Math.abs(adjacent.y - end.y) <= 4,
          size + ' next moved on the final frame: ' + JSON.stringify({ adjacent, end }));
      }
    }
    assert(await next.isDisabled(), size + ' lesson must reach its final frame');
    const practice = await inspect(follow, size + ' practice link', 44);
    await assertNoHorizontalScroll(page, size + ' lesson end');
    await snapshot(page, size + '-lesson-end');
    console.log(size + ' lesson targets: ' + JSON.stringify({ next: start, practice }));
  } catch (error) {
    await snapshot(page, size + '-failure');
    throw error;
  } finally {
    await context.close();
  }
}

(async () => {
  let browser;
  try {
    await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/';
    browser = await chromium.launch({ channel: 'chrome' });
    for (const [width, height] of sizes) await exercise(browser, base, width, height);
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
