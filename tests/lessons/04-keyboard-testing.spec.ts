/**
 * Lesson 04: keyboard testing by hand.
 *
 * Put the mouse away. Tab, Shift+Tab, Enter, Space, arrow keys, Escape. Ask four questions:
 * can I reach it, can I see where I am, can I use it, can I get out again?
 * Do this by hand first. The tests below repeat the same walk, so you can see what to look for.
 */
import { test, expect } from '../../framework/a11y.ts';
import { focused, focusIsHidden, focusIsVisible, tabTo } from '../../framework/keyboard.ts';

const openCart = async (page: import('@playwright/test').Page) => {
  await page.getByRole('button', { name: 'Add to cart: Monstera' }).click();
  await page.getByRole('button', { name: 'Cart', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
};

test('the first Tab offers a way past the menu', async ({ page, shop }) => {
  await shop.open('/care');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Read the watering guide' })).toBeFocused(); // straight to the content

  await shop.open('/care', 'no-skip-link');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Plants' })).toBeFocused(); // the whole menu, on every page
});

test('you can see where you are', async ({ page, shop }) => {
  await shop.open('/products/1');
  await tabTo(page, 'Add to cart');
  expect(await focusIsVisible(page)).toBe(true);

  await shop.open('/products/1', 'no-focus');
  await tabTo(page, 'Add to cart');
  expect(await focusIsVisible(page)).toBe(false);
});

test('you can leave the cart with Escape', async ({ page, shop }) => {
  await shop.open('/products');
  await openCart(page);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeHidden();
});

test('stuck: the cart that never lets you out', async ({ page, shop }) => {
  await shop.open('/products', 'cart-trap');
  await openCart(page);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeVisible(); // Escape does nothing

  const visited = new Set<string>();
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    visited.add((await focused(page)).name);
  }
  expect([...visited].sort()).toEqual(['Go to checkout', 'Remove Monstera']); // round and round, and "Close" is not a stop
});

test('focus must not hide behind the sticky header', async ({ page, shop }) => {
  await page.setViewportSize({ width: 900, height: 420 });
  const hiddenStops = async () => {
    const hidden: string[] = [];
    await page.getByRole('link', { name: 'help@growshop.example' }).focus();
    for (let i = 0; i < 18; i++) {
      await page.keyboard.press('Shift+Tab'); // going back up is when things slide under the header
      if (await focusIsHidden(page)) hidden.push((await focused(page)).name);
    }
    return hidden;
  };
  await shop.open('/products');
  expect(await hiddenStops()).toEqual([]);
  await shop.open('/products', 'sticky-header');
  expect((await hiddenStops()).length).toBeGreaterThan(0);
});
