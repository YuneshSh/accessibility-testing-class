/**
 * Lesson 13: dialogs, menus, tabs and live updates.
 *
 * Every widget has a known set of keys and states (the ARIA Authoring Practices Guide lists them).
 * And whatever changes without a page load must be announced, or a screen reader user never knows.
 */
import { test, expect } from '../../framework/a11y.ts';
import { heardAfter } from '../../framework/checks.ts';
import { listen } from '../../framework/screen-reader.ts';

test('menu: arrow keys move, Escape closes, focus returns', async ({ page, shop }) => {
  await shop.open('/products');
  const sort = page.getByRole('button', { name: 'Sort' });
  await sort.press('Enter');
  await expect(page.getByRole('menuitemradio', { name: 'Name' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitemradio', { name: 'Lowest price' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('menuitemradio', { name: 'Highest price' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(sort).toBeFocused();
});

test('menu: with the barrier, it opens but no key works', async ({ page, shop }) => {
  await shop.open('/products', 'menu-no-arrows');
  const sort = page.getByRole('button', { name: 'Sort' });
  await sort.press('Enter');
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(sort).toBeFocused(); // still on the button
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toBeVisible(); // and it will not close
});

test('tabs: arrow keys change the tab, and the state says which one is open', async ({ page, shop }) => {
  await shop.open('/account');
  await page.getByRole('tab', { name: 'Orders' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Details', selected: true })).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Details' })).toBeVisible();

  await shop.open('/account', 'tabs-no-state');
  await page.getByRole('tab', { name: 'Details' }).click(); // the colour changes...
  await expect(page.getByRole('tab', { selected: true })).toHaveCount(0); // ...but no tab says "selected"
});

test('search: the number of suggestions and the active one are announced', async ({ page, shop }) => {
  await shop.open('/products');
  const search = page.getByRole('combobox', { name: 'Search plants' });
  const heard = await listen(page);
  await search.pressSequentially('po');
  await expect(page.getByRole('option')).toHaveText(['Pothos']);
  expect((await heard()).at(-1)).toBe('1 suggestion');
  await page.keyboard.press('ArrowDown');
  await expect(search).toHaveAttribute('aria-activedescendant', 'option-0');
  await page.keyboard.press('Enter');
  await expect(search).toHaveValue('Pothos');

  await shop.open('/products', 'search-silent');
  const heardNow = await listen(page);
  await search.pressSequentially('po');
  await expect(page.getByRole('option')).toHaveText(['Pothos']); // visible
  expect(await heardNow()).toEqual([]); // and silent
});

test('"Added to cart" that nobody hears', async ({ page, shop }) => {
  await shop.open('/products/1');
  expect(await heardAfter(page, 'Add to cart')).toEqual(['Added to cart']);
  await shop.open('/products/1', 'silent-toast');
  expect(await heardAfter(page, 'Add to cart')).toEqual([]);
  await expect(page.getByText('Added to cart')).toBeVisible(); // it is on the screen
});

test('a new screen without a page load: new title, focus on the heading', async ({ page, shop }) => {
  await shop.open('/account');
  await page.getByRole('link', { name: 'Return this order' }).click();
  await expect(page).toHaveTitle('Return an order | Grow Shop');
  await expect(page.getByRole('heading', { name: 'Return an order' })).toBeFocused();

  await shop.open('/account', 'silent-page-change');
  await page.getByRole('link', { name: 'Return this order' }).click();
  await expect(page.getByRole('heading', { name: 'Return an order' })).toBeVisible();
  await expect(page).toHaveTitle('Your account | Grow Shop'); // the old title
  await expect(page.getByRole('heading', { name: 'Return an order' })).not.toBeFocused();
});
