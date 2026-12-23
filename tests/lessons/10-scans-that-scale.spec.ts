/**
 * Lesson 10: scans that scale.
 *
 * One fixture, every page, and the states people really see: open dialogs, open menus, error messages.
 * axe only checks what is on the screen right now. Old problems go on a list with a ticket and an end date.
 */
import { test, expect, needsReview, onlyNew, PAGES, rules, scan, type KnownIssue } from '../../framework/a11y.ts';

for (const path of PAGES) {
  test(`${path} has no new accessibility problems`, async ({ shop }) => {
    await shop.open(path);
    await shop.expectAccessible();
  });
}

test('the page passes, but the open cart fails', async ({ page, shop }) => {
  await shop.open('/products', 'cart-no-name');
  await page.getByRole('button', { name: 'Add to cart: Monstera' }).click();
  expect(await scan(page)).toEqual([]); // the cart is closed, so axe cannot see it

  await page.getByRole('button', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
  expect(rules(await scan(page))).toEqual(['button-name']);
});

test('scan the open states: cart, sort menu, suggestions, form errors', async ({ page, shop }) => {
  await shop.open('/products');
  await page.getByRole('button', { name: 'Sort' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await shop.expectAccessible();
  await page.keyboard.press('Escape');

  await page.getByRole('combobox', { name: 'Search plants' }).fill('p');
  await expect(page.getByRole('listbox')).toBeVisible();
  await shop.expectAccessible();

  await page.getByRole('button', { name: 'Add to cart: Monstera' }).click();
  await page.getByRole('button', { name: 'Cart', exact: true }).click();
  await shop.expectAccessible();

  await shop.open('/checkout');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: /5 problems/ })).toBeVisible();
  await shop.expectAccessible();
});

test('target size is only checked if you ask for the WCAG 2.2 rules', async ({ page, shop }) => {
  const AxeBuilder = (await import('@axe-core/playwright')).default;
  await shop.open('/products', 'tiny-targets');
  const byDefault = await new AxeBuilder({ page }).analyze(); // no tags: this rule is off
  expect(byDefault.violations.map((v) => v.id)).not.toContain('target-size');
  expect(rules(await scan(page))).toEqual(['target-size']); // with the wcag22aa tag it is on
});

test('"needs review" is not a pass', async ({ page, shop }) => {
  await shop.open('/care', 'no-captions');
  expect(await scan(page)).toEqual([]);
  expect(await needsReview(page)).toContain('video-caption'); // axe cannot tell if the video has speech: you can
});

test('a known issue is hidden until its date, and only that one', async ({ page, shop }) => {
  await shop.open('/products/1', 'low-contrast,no-alt');
  const found = await scan(page);
  expect(rules(found)).toEqual(['color-contrast', 'image-alt']);

  const known: KnownIssue[] = [{ page: '/products/1', rule: 'color-contrast', target: '#note', ticket: 'SHOP-212', until: '2027-03-31' }];
  expect(rules(onlyNew('/products/1', found, known, new Date('2027-01-15')))).toEqual(['image-alt']);
  expect(rules(onlyNew('/products/1', found, known, new Date('2027-04-01')))).toEqual(['color-contrast', 'image-alt']); // time is up
});
