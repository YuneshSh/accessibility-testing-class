/**
 * Lesson 06: colour, zoom and motion.
 *
 * About 1 in 12 men and 1 in 200 women see colours differently, many people zoom in, and moving things make some
 * people ill. Check by hand: contrast, colour as the only signal, 400% zoom, more text spacing, less motion.
 */
import { test, expect } from '../../framework/a11y.ts';
import { clippedText, contrast, sidewaysScroll } from '../../framework/display.ts';
import { motionLeft } from '../../framework/checks.ts';

test('contrast is a number: 4.5 for normal text, 3 for large text and icons', () => {
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1);
  expect(contrast('#4b5a51', '#ffffff')).toBeGreaterThan(4.5); // the delivery note on the good page
  expect(contrast('#a9b4ad', '#ffffff')).toBeLessThan(3); // the same note with the low-contrast barrier
});

test('a sale price must not be shown by colour alone', async ({ page, shop }) => {
  await shop.open('/products/1');
  await expect(page.getByText('Sale price $24.00')).toBeVisible(); // words, and also red
  await shop.open('/products/1', 'colour-only');
  await expect(page.getByText('$24.00')).toHaveText('$24.00'); // red is the only hint
  await expect(page.getByText(/sale/i)).toHaveCount(0);
});

test('at 400% zoom nothing sticks out to the side', async ({ page, shop }) => {
  await shop.open('/products');
  expect(await sidewaysScroll(page)).toBe(0);
  await shop.open('/products', 'no-reflow');
  expect(await sidewaysScroll(page)).toBeGreaterThan(600); // now you scroll sideways for every line
});

test('text survives more spacing', async ({ page, shop }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await shop.open('/products');
  expect(await clippedText(page)).toEqual([]);
  await shop.open('/products', 'clipped-text');
  expect(await clippedText(page)).toContain('Fiddle leaf fig');
});

test('less motion means less motion', async ({ page, shop }) => {
  await shop.open('/');
  expect(await motionLeft(page)).toBe(0);
  await shop.open('/', 'ignores-motion');
  expect(await motionLeft(page)).toBe(1);
});
