/**
 * Lesson 00: what accessibility is, and why testers own part of it.
 *
 * Accessibility means people with disabilities can use your product. The quickest test needs no tool:
 * unplug the mouse and try to buy something. Here a test does it, from the product page to "Order placed".
 */
import { test, expect } from '../../framework/a11y.ts';
import { focused, tabTo } from '../../framework/keyboard.ts';

test('buy a plant with the mouse unplugged', async ({ page, shop }) => {
  await shop.open('/products/1');

  expect(await tabTo(page, 'Add to cart')).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Added to cart');

  await page.keyboard.press('Shift+Tab'); // back to the cart, one stop before the button
  expect((await focused(page)).name).toBe('Cart');
  await page.keyboard.press('Enter');
  expect(await tabTo(page, 'Go to checkout')).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible();

  for (const [field, value] of [['Full name', 'Robin Lee'], ['Email', 'robin@example.com'], ['Street', 'Leaf Street 5'], ['City', 'Berlin'], ['Postcode', '10115']]) {
    expect(await tabTo(page, field)).toBe(true);
    await page.keyboard.type(value);
  }
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Order placed' })).toBeFocused();
});

test('with one fake button, a keyboard user cannot buy at all', async ({ page, shop }) => {
  await shop.open('/products/1', 'div-button');
  await page.getByText('Add to cart', { exact: true }).click(); // with a mouse everything looks fine
  await expect(page.getByRole('status')).toHaveText('Added to cart');

  await page.reload();
  expect(await tabTo(page, 'Add to cart')).toBe(false); // with a keyboard the button does not exist
});
