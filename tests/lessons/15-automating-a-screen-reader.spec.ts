/**
 * Lesson 15: automating a screen reader.
 *
 * Two levels. A virtual screen reader runs in the page, on any machine, in a second: that is this file.
 * Real NVDA and VoiceOver can be driven too, with Guidepup: see examples/real-screen-reader. Use the first on
 * every pull request, and the second for a few important journeys.
 */
import { test, expect } from '../../framework/a11y.ts';
import { heardAfter } from '../../framework/checks.ts';
import { listen, readAloud } from '../../framework/screen-reader.ts';

test('the exact words of the contact form', async ({ page, shop }) => {
  await shop.open('/checkout');
  const said = await readAloud(page, 'fieldset');
  expect(said).toEqual([
    'group, Contact', 'Contact',
    'Full name', 'textbox, Full name',
    'Email', 'We send the receipt here', 'textbox, Email We send the receipt here',
    'end of group, Contact',
  ]);
});

test('after a mistake, the field says what is wrong', async ({ page, shop }) => {
  await shop.open('/checkout');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: /5 problems/ })).toBeFocused();
  const said = await readAloud(page, 'fieldset');
  console.log(said.join('\n'));
  const name = said.find((phrase) => phrase.startsWith('textbox, Full name'));
  expect(name).toContain('Enter your full name');
  expect(name).toContain('invalid');
});

test('with silent errors, the words are the same as before', async ({ page, shop }) => {
  await shop.open('/checkout', 'silent-errors');
  const before = await readAloud(page, 'fieldset');
  await page.getByRole('button', { name: 'Place order' }).click();
  expect(await readAloud(page, 'fieldset')).toEqual(before); // you pressed the button and heard nothing new
});

test('live messages arrive in the right order', async ({ page, shop }) => {
  await shop.open('/products');
  const heard = await listen(page);
  await page.getByRole('button', { name: 'Add to cart: Aloe vera' }).click();
  await page.getByRole('button', { name: 'Sort' }).click();
  await page.getByRole('menuitemradio', { name: 'Lowest price' }).click();
  expect(await heard()).toEqual(['Aloe vera added to cart', 'Sorted by lowest price']);
});

test('one word is enough to fail: the icon button in the cart', async ({ page, shop }) => {
  for (const [bug, phrase] of [[undefined, 'button, Remove Monstera'], ['cart-no-name', 'button']] as const) {
    await shop.open('/products', bug);
    if (!bug) await heardAfter(page, 'Add to cart: Monstera');
    await page.getByRole('button', { name: 'Cart', exact: true }).click();
    expect(await readAloud(page, '#cart-dialog')).toContain(phrase);
  }
});
