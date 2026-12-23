/**
 * Lesson 12: names, roles and ARIA snapshots.
 *
 * Check one element with toHaveRole() and toHaveAccessibleName(). Check a whole part of the page with
 * toMatchAriaSnapshot(): it compares the accessibility tree, so a new colour does not break it and a lost heading does.
 */
import { test, expect } from '../../framework/a11y.ts';

test('role, name and description of one element', async ({ page, shop }) => {
  await shop.open('/products');
  const add = page.getByRole('listitem').filter({ hasText: 'Pothos' }).getByText('Add to cart');
  await expect(add).toHaveRole('button');
  await expect(add).toHaveAccessibleName('Add to cart: Pothos');
});

const CARD = `
  - listitem:
    - heading "Monstera" [level=2]:
      - link "Monstera"
    - paragraph: $24.00
    - 'button "Add to cart: Monstera"'
    - button "Save Monstera"
`;

test('a product card, as a snapshot', async ({ page, shop }) => {
  await shop.open('/products');
  await expect(page.getByRole('main')).toMatchAriaSnapshot(CARD);
});

test('a redesign drops the heading, and the snapshot notices', async ({ page, shop }) => {
  await shop.open('/products', 'dropped-heading');
  await expect(page.getByRole('link', { name: 'Monstera' })).toBeVisible(); // it still looks like a heading
  await expect(page.getByRole('main')).not.toMatchAriaSnapshot(CARD);
  await expect(page.getByRole('main').getByRole('heading')).toHaveCount(1); // six headings are gone
});

test('names can be patterns, so prices may change', async ({ page, shop }) => {
  await shop.open('/products');
  await page.getByRole('button', { name: 'Add to cart: Monstera' }).click();
  await page.getByRole('button', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('dialog')).toMatchAriaSnapshot(`
    - dialog "Your cart":
      - heading "Your cart" [level=2]
      - list:
        - listitem:
          - text: /Monstera \\$\\d+\\.00/
          - button "Remove Monstera"
      - paragraph:
        - text: Total
        - strong: /\\$\\d+\\.00/
      - link "Go to checkout"
      - button "Close"
  `);
});

test('states are part of the snapshot', async ({ page, shop }) => {
  await shop.open('/account');
  await expect(page.getByRole('tablist')).toMatchAriaSnapshot(`
    - tablist "Account":
      - tab "Orders" [selected]
      - tab "Details"
      - tab "Offers"
  `);
});
