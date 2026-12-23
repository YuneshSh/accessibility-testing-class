// Lesson 09: your first axe scan, and what it cannot see.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const scan = (page: Page) =>
  new AxeBuilder({ page }).withTags(WCAG_AA).analyze();

/** Press Tab until the element with this text has focus. False if we go all the way round without it. */
async function canTabTo(page: Page, text: string) {
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    if ((await page.locator(':focus').textContent({ timeout: 500 }).catch(() => ''))?.trim() === text) return true;
  }
  return false;
}

test('the product page has no axe violations', async ({ page }) => {
  await page.goto('/products/1');
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test('axe finds five of the ten planted barriers', async ({ page }) => {
  await page.goto('/products/1?bug=all');
  const { violations } = await scan(page);
  expect(violations.map((v) => v.id).sort()).toEqual(['button-name', 'color-contrast', 'html-has-lang', 'image-alt', 'label']);
});

for (const bug of ['div-button', 'bad-alt', 'no-focus', 'silent-toast', 'colour-only']) {
  test(`axe says nothing about ${bug}`, async ({ page }) => {
    await page.goto(`/products/1?bug=${bug}`);
    expect((await scan(page)).violations).toEqual([]);
  });
}

test('you can buy with the keyboard alone', async ({ page }) => {
  await page.goto('/products/1');
  expect(await canTabTo(page, 'Add to cart')).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Added to cart');
});

test('the keyboard check catches the fake button that axe missed', async ({ page }) => {
  await page.goto('/products/1?bug=div-button');
  expect(await canTabTo(page, 'Add to cart')).toBe(false);
});
