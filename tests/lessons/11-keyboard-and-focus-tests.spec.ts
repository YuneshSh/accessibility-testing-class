/**
 * Lesson 11: keyboard and focus tests.
 *
 * The walk from lesson 04 as automated tests: the Tab order written down in code, focus visible at every stop,
 * and focus going into a dialog, staying there and coming back.
 */
import { test, expect } from '../../framework/a11y.ts';
import { cartProblems, focusProblems } from '../../framework/checks.ts';
import { focused, tabOrder } from '../../framework/keyboard.ts';

test('the Tab order of the sign in page', async ({ page, shop }) => {
  await shop.open('/login');
  expect(await tabOrder(page)).toEqual([
    'link: Skip to main content', 'link: Plants', 'link: Care guides', 'link: Account', 'link: Sign in', 'button: Cart',
    'field: Email', 'field: Password', 'button: Show password', 'button: Sign in',
    'link: help@growshop.example',
  ]);
});

test('the fake button is missing from the Tab order', async ({ page, shop }) => {
  await shop.open('/products/1');
  expect(await tabOrder(page)).toContain('button: Add to cart');
  await shop.open('/products/1', 'div-button');
  expect(await tabOrder(page)).not.toContain('button: Add to cart');
});

for (const path of ['/products/1', '/checkout', '/login', '/account']) {
  test(`${path}: focus is visible at every stop`, async ({ page, shop }) => {
    await shop.open(path);
    expect(await focusProblems(page)).toEqual([]);
  });
}

test('the check catches a missing focus outline', async ({ page, shop }) => {
  await shop.open('/products/1', 'no-focus');
  expect(await focusProblems(page)).toContain('no visible focus: Add to cart');
});

test('focus goes into the cart, stays there, and comes back', async ({ page, shop }) => {
  await shop.open('/products');
  await page.getByRole('button', { name: 'Add to cart: Monstera' }).click();
  const opener = page.getByRole('button', { name: 'Cart', exact: true });
  const cart = page.getByRole('dialog', { name: 'Your cart' });
  await opener.press('Enter');
  await expect(cart.getByRole('heading', { name: 'Your cart' })).toBeFocused(); // so the title is read first

  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(['Remove Monstera', 'Go to checkout', 'Close', '']).toContain((await focused(page)).name); // '' is the browser's own toolbar
  }
  await page.keyboard.press('Escape');
  await expect(cart).toBeHidden();
  await expect(opener).toBeFocused();
});

test('removing an item does not lose your place', async ({ page, shop }) => {
  await shop.open('/products');
  await page.getByRole('button', { name: 'Add to cart: Pothos' }).click();
  await page.getByRole('button', { name: 'Cart', exact: true }).click();
  await page.getByRole('button', { name: 'Remove Pothos' }).press('Enter');
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your cart' })).toBeFocused(); // the button is gone, focus is not
});

test('one check, three kinds of cart', async ({ page, shop }) => {
  await shop.open('/products');
  await page.getByRole('button', { name: 'Add to cart: Monstera' }).click();
  expect(await cartProblems(page)).toEqual([]);
  await shop.open('/products', 'cart-trap');
  expect(await cartProblems(page)).toEqual(['Escape does not close the dialog']);
  await shop.open('/products', 'cart-focus');
  expect(await cartProblems(page)).toContain('focus stays behind the dialog');
});
