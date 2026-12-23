/**
 * Lesson 07: forms, errors and login.
 *
 * Send the form empty. Do you learn what went wrong, where, and how to fix it, without seeing the screen?
 * Then look at the labels, what is asked twice, and whether signing in is a memory test.
 */
import { test, expect, scan } from '../../framework/a11y.ts';
import { placeholderOnly, withoutAutocomplete } from '../../framework/checks.ts';

test('an empty checkout tells you what is wrong and where', async ({ page, shop }) => {
  await shop.open('/checkout');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: 'There are 5 problems with your form' })).toBeFocused();
  await page.getByRole('link', { name: 'Enter your full name' }).click();
  const name = page.getByLabel('Full name');
  await expect(name).toBeFocused(); // the link in the summary goes to the field
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription('Enter your full name');
});

test('the silent version: a red border and nothing else', async ({ page, shop }) => {
  await shop.open('/checkout', 'silent-errors');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: /problem/ })).toHaveCount(0);
  await expect(page.getByLabel('Full name')).not.toHaveAttribute('aria-invalid');
  await expect(page.getByRole('button', { name: 'Place order' })).toBeFocused(); // nothing moved, nothing was said
  expect(await scan(page)).toEqual([]); // and axe sees no problem
});

test('a placeholder is not a label', async ({ page, shop }) => {
  await shop.open('/checkout');
  expect(await placeholderOnly(page)).toEqual([]);
  await shop.open('/checkout', 'placeholder-label');
  expect(await placeholderOnly(page)).toContain('Postcode');
  expect(await scan(page)).toEqual([]); // axe accepts it, so this one is yours
});

test('do not ask for the same thing twice', async ({ page, shop }) => {
  await shop.open('/checkout');
  await expect(page.getByLabel('Same as the delivery address')).toBeChecked(); // WCAG 3.3.7
  await shop.open('/checkout', 'ask-twice');
  await expect(page.getByLabel('Billing street')).toBeVisible();
  await expect(page.getByLabel('Same as the delivery address')).toHaveCount(0);
});

test('the browser can fill in what it already knows', async ({ page, shop }) => {
  await shop.open('/checkout');
  expect(await withoutAutocomplete(page)).toEqual([]); // WCAG 1.3.5
  await shop.open('/checkout', 'no-autocomplete');
  expect(await withoutAutocomplete(page)).toEqual(['name', 'email', 'street', 'city', 'postcode']);
});

test('one fixed field is enough to go on', async ({ page, shop }) => {
  await shop.open('/login');
  await page.getByLabel('Email').fill('robin');
  await page.getByLabel('Password', { exact: true }).fill('leaf');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'There is 1 problem with your form' })).toBeFocused();
  await expect(page.getByLabel('Email')).toHaveAccessibleDescription('Enter an email address like name@example.com');
  await page.getByLabel('Email').fill('robin@example.com');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'You are signed in' })).toBeFocused();
});
