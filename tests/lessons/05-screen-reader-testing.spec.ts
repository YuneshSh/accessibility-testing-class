/**
 * Lesson 05: screen reader testing.
 *
 * NVDA (Windows, free) and VoiceOver (built into macOS and iOS) read the accessibility tree out loud.
 * Learn five keys, close your eyes, and do one task. The virtual screen reader below prints what you would
 * roughly hear. Real products word things differently, so listen to a real one too.
 */
import { test, expect } from '../../framework/a11y.ts';
import { headings } from '../../framework/checks.ts';
import { readAloud } from '../../framework/screen-reader.ts';

test('the good product page, read out loud', async ({ page, shop }) => {
  await shop.open('/products/1');
  const said = await readAloud(page);
  console.log(said.join('\n'));
  expect(said).toContain('image, Monstera plant with split leaves in a clay pot');
  expect(said).toContain('Sale price $24.00');
  expect(said).toContain('button, Add to cart');
  expect(said).toContain('textbox, Email me when it is back in stock');
});

test('the same page with ten barriers', async ({ page, shop }) => {
  await shop.open('/products/1', 'all');
  const said = await readAloud(page);
  console.log(said.join('\n'));
  expect(said).not.toContain('button, Add to cart'); // plain text now
  expect(said).toContain('image, IMG_2041.jpg'); // a file name
  expect(said).toContain('textbox'); // a text field for what?
  expect(said).not.toContain('Sale price $24.00'); // two prices, no hint which one counts
});

test('people jump by heading, so the headings must tell the story', async ({ page, shop }) => {
  await shop.open('/care');
  expect(await headings(page)).toEqual([
    { level: 1, text: 'Care guides' },
    ...['Watering', 'Light', 'Soil', 'Pots', 'Pests'].map((text) => ({ level: 2, text })),
  ]);
});

test('people jump by landmark too', async ({ page, shop }) => {
  await shop.open('/care');
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
});
