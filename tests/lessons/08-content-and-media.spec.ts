/**
 * Lesson 08: content and media.
 *
 * Most of these need a person: only you can say if an alt text is useful. But a short script finds the suspicious ones.
 */
import { test, expect, scan } from '../../framework/a11y.ts';
import { fileNameAlts, headingProblems, tablesWithoutHeaders, vagueLinks, videosWithoutCaptions } from '../../framework/checks.ts';

test('five "Read more" links go to five different places', async ({ page, shop }) => {
  await shop.open('/care');
  expect(await vagueLinks(page)).toEqual([]);
  await shop.open('/care', 'read-more');
  await expect(page.getByRole('link', { name: 'Read more' })).toHaveCount(5);
  expect(await vagueLinks(page)).toEqual(['Read more']);
});

test('alt text says what the picture says', async ({ page, shop }) => {
  await shop.open('/products/1');
  await expect(page.getByRole('img', { name: 'A healthy leaf: deep green with no brown edges' })).toBeVisible();
  expect(await fileNameAlts(page)).toEqual([]);
  await shop.open('/products/1', 'bad-alt');
  expect(await fileNameAlts(page)).toEqual(['IMG_2041.jpg']);
});

test('decoration has an empty alt, so nobody has to hear it', async ({ page, shop }) => {
  await shop.open('/');
  await expect(page.getByRole('img')).toHaveCount(0); // the swaying plant is there, but not in the tree
});

test('headings go down one step at a time', async ({ page, shop }) => {
  await shop.open('/care');
  expect(await headingProblems(page)).toEqual([]);
  await shop.open('/care', 'skipped-heading');
  expect(await headingProblems(page)).toEqual(['h1 is followed by h4: Watering']);
});

test('a table needs header cells', async ({ page, shop }) => {
  await shop.open('/care');
  await expect(page.getByRole('table', { name: 'How often to water' }).getByRole('rowheader', { name: 'Pothos' })).toBeVisible();
  expect(await tablesWithoutHeaders(page)).toBe(0);
  await shop.open('/care', 'table-no-headers');
  expect(await tablesWithoutHeaders(page)).toBe(1); // "Every 14 days" of what, and when?
});

test('another language is marked, so it is pronounced right', async ({ page, shop }) => {
  await shop.open('/care');
  await expect(page.getByText('menos agua, más raíces', { exact: true })).toHaveAttribute('lang', 'es');
  await shop.open('/care', 'no-part-lang');
  await expect(page.getByText('menos agua, más raíces', { exact: true })).not.toHaveAttribute('lang');
});

test('the video has captions', async ({ page, shop }) => {
  await shop.open('/care');
  expect(await videosWithoutCaptions(page)).toBe(0);
  await shop.open('/care', 'no-captions');
  expect(await videosWithoutCaptions(page)).toBe(1);
  expect(await scan(page)).toEqual([]); // axe files this under "needs review", see lesson 10
});
