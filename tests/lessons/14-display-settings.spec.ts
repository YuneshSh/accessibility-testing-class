/**
 * Lesson 14: display settings in code.
 *
 * Playwright can switch on what users switch on: a narrow (zoomed) screen, less motion, forced colours, more spacing.
 * Each page gets the same four checks.
 */
import { test, expect, PAGES } from '../../framework/a11y.ts';
import { motionLeft } from '../../framework/checks.ts';
import { clippedText, sidewaysScroll, smallTargets } from '../../framework/display.ts';
import { focusIsVisible, tabTo } from '../../framework/keyboard.ts';

for (const path of PAGES) {
  test(`${path} works with the user's display settings`, async ({ page, shop }) => {
    await shop.open(path);
    expect.soft(await smallTargets(page), 'targets under 24 px').toEqual([]);
    expect.soft(await motionLeft(page), 'animations with reduced motion on').toBe(0);
    expect.soft(await sidewaysScroll(page), 'pixels sticking out at 320 px').toBe(0);
    expect.soft(await clippedText(page), 'text cut off with more spacing').toEqual([]);
  });
}

test('the checks catch a layout that breaks', async ({ page, shop }) => {
  await shop.open('/products', 'no-reflow,clipped-text,tiny-targets');
  expect(await smallTargets(page)).toHaveLength(12);
  expect(await sidewaysScroll(page)).toBeGreaterThan(600);
  expect(await clippedText(page)).not.toEqual([]);
});

test('forced colours: a focus ring made of shadow disappears', async ({ page, shop }) => {
  await page.emulateMedia({ forcedColors: 'active' }); // Windows contrast themes
  await shop.open('/products');
  await tabTo(page, 'Sort');
  expect(await focusIsVisible(page)).toBe(true); // an outline survives

  await shop.open('/products', 'shadow-focus');
  await tabTo(page, 'Sort');
  expect(await focusIsVisible(page)).toBe(false); // a box-shadow is removed by the browser

  await page.emulateMedia({ forcedColors: 'none' });
  expect(await focusIsVisible(page)).toBe(true); // in normal colours you would never notice
});
