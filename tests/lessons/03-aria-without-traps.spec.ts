/**
 * Lesson 03: ARIA without the traps.
 *
 * ARIA changes what the accessibility tree says. It does not change what the page does.
 * First rule: if an HTML element already does the job, use it. Wrong ARIA is worse than none.
 */
import { test, expect, scan, rules } from '../../framework/a11y.ts';

test('trap 1: a wrong aria-label replaces the text you can see', async ({ page, shop }) => {
  await shop.open('/products', 'wrong-label');
  const first = page.getByRole('listitem').filter({ hasText: 'Monstera' }).getByText('Add to cart');
  await expect(first).toHaveText('Add to cart'); // on the screen
  await expect(first).toHaveAccessibleName('Item 1'); // in the screen reader
  expect(rules(await scan(page))).toContain('label-content-name-mismatch'); // WCAG 2.5.3 Label in Name
});

test('the fix: keep the visible words, then add detail', async ({ page, shop }) => {
  await shop.open('/products');
  await expect(page.getByRole('button', { name: 'Add to cart: Monstera' })).toHaveText('Add to cart');
  expect(rules(await scan(page))).toEqual([]);
});

test('trap 2: role="button" gives a div the name, not the behaviour', async ({ page }) => {
  await page.setContent(`
    <div role="button" onclick="out.textContent += 'div '">Fake</div>
    <button onclick="out.textContent += 'button '">Real</button><p id="out" data-testid="out"></p>`);
  await expect(page.getByRole('button', { name: 'Fake' })).toBeVisible(); // it calls itself a button
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Real' })).toBeFocused(); // but Tab walks past it
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('out')).toHaveText('button');
});

test('trap 3: aria-hidden on something you can focus', async ({ page }) => {
  await page.setContent('<html lang="en"><title>Trap 3</title><main><h1>Trap 3</h1><button aria-hidden="true">Pay now</button></main></html>');
  await expect(page.getByRole('button', { name: 'Pay now' })).toHaveCount(0); // gone for a screen reader
  await page.keyboard.press('Tab');
  await expect(page.getByText('Pay now')).toBeFocused(); // yet Tab stops there, in silence
  expect(rules(await scan(page))).toEqual(['aria-hidden-focus']);
});

test('good ARIA: a state that HTML has no attribute for', async ({ page, shop }) => {
  await shop.open('/products');
  const sort = page.getByRole('button', { name: 'Sort' });
  await expect(sort).toHaveAttribute('aria-expanded', 'false');
  await sort.click();
  await expect(sort).toHaveAttribute('aria-expanded', 'true');
});
