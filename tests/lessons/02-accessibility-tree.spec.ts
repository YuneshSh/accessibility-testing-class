/**
 * Lesson 02: the accessibility tree.
 *
 * The browser builds a second version of the page for screen readers and other assistive technology: a tree of
 * roles, names and states. It is the same tree getByRole() searches, so a role locator is a small accessibility check.
 */
import { test, expect } from '../../framework/a11y.ts';

test('a real button has a role, a name and keyboard support for free', async ({ page, shop }) => {
  await shop.open('/products/1');
  const button = page.getByRole('button', { name: 'Add to cart' });
  await expect(button).toBeVisible();
  await button.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Added to cart');
});

test('a clickable div looks the same and is just text in the tree', async ({ page, shop }) => {
  await shop.open('/products/1', 'div-button');
  await expect(page.getByText('Add to cart', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add to cart' })).toHaveCount(0);
});

test('role, name and state: the three things to check', async ({ page, shop }) => {
  await shop.open('/products');
  const save = page.getByRole('button', { name: 'Save Monstera' }); // role and name
  await expect(save).toHaveAttribute('aria-pressed', 'false'); // state
  await save.click();
  await expect(page.getByRole('button', { name: 'Save Monstera', pressed: true })).toBeVisible();
});

test('where a name comes from', async ({ page, shop }) => {
  await shop.open('/products/1');
  await expect(page.getByRole('button', { name: 'Notify me' })).toHaveText('Notify me'); // its own text
  await expect(page.getByRole('textbox')).toHaveAccessibleName('Email me when it is back in stock'); // its label
  await expect(page.getByRole('img', { name: /^Monstera/ })).toHaveAttribute('alt', /split leaves/); // the alt text
  await expect(page.getByRole('button', { name: 'Cart', exact: true })).toHaveAttribute('aria-label', 'Cart'); // aria-label
});

test('see the tree as text', async ({ page, shop }) => {
  await shop.open('/products/1');
  const tree = await page.getByRole('main').ariaSnapshot();
  console.log(tree);
  expect(tree).toContain('- heading "Monstera" [level=1]');
  expect(tree).toContain('- button "Add to cart"');

  await shop.open('/products/1', 'div-button');
  expect(await page.getByRole('main').ariaSnapshot()).not.toContain('- button "Add to cart"');
});
