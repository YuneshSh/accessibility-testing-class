/**
 * Lesson 17: bug reports and audits.
 *
 * "axe says button-name, serious" gets ignored. "A blind customer cannot open the cart" gets fixed.
 * Severity comes from what the user cannot do. An audit says what was tested, and what was not.
 */
import { test, expect } from '../../framework/a11y.ts';
import { tabTo } from '../../framework/keyboard.ts';
import { bugReport, conformanceReport, samplePages, severity, type Problem } from '../../framework/report.ts';

const fakeButton: Problem = {
  title: 'You cannot add a plant to the cart with the keyboard',
  page: '/products/1', wcag: '2.1.1', effect: 'blocked', keyJourney: true,
  who: 'Everyone who does not use a mouse: keyboard, switch and screen reader users',
  steps: ['Open /products/1', 'Press Tab until you have gone through the whole page'],
  expected: 'Focus stops on "Add to cart", and Enter adds the plant',
  actual: 'Focus goes from "Cart" straight to the email field',
};

test('severity comes from the user, not from the tool', () => {
  expect(severity(fakeButton)).toBe('critical');
  expect(severity({ effect: 'blocked', keyJourney: false })).toBe('high');
  expect(severity({ effect: 'hard', keyJourney: true })).toBe('high');
  expect(severity({ effect: 'annoying', keyJourney: false })).toBe('low');
});

test('a bug report people act on', () => {
  const report = bugReport(fakeButton);
  console.log(report);
  expect(report).toContain('# [critical] You cannot add a plant to the cart with the keyboard');
  expect(report).toContain('2.1.1 Keyboard (level A)');
  expect(() => bugReport({ ...fakeButton, wcag: '4.1.1' })).toThrow('not a WCAG 2.2'); // Parsing was removed in 2.2
});

test('the steps in the report really show the bug', async ({ page, shop }) => {
  await shop.open('/products/1', 'div-button');
  expect(await tabTo(page, 'Add to cart')).toBe(false);
  await shop.open('/products/1');
  expect(await tabTo(page, 'Add to cart')).toBe(true); // and this is how you verify the fix
});

test('pick the pages: the key ones, plus a random few', () => {
  const key = ['/products', '/products/1', '/checkout', '/login'];
  const sample = samplePages(key, [...key, '/', '/care', '/account', '/products/2', '/products/3'], 2);
  expect(sample).toHaveLength(6);
  expect(sample.slice(0, 4)).toEqual(key);
  expect(new Set(sample).size).toBe(6);
});

test('a conformance report never says "Supports" for something nobody tested', () => {
  const rows = conformanceReport(['1.1.1', '2.1.1', '1.4.3'], [fakeButton, { title: 'The delivery note is pale grey', wcag: '1.4.3', effect: 'hard' }]);
  const answer = (id: string) => rows.find((row) => row.id === id)?.answer;
  expect(rows).toHaveLength(55);
  expect(answer('1.1.1')).toBe('Supports');
  expect(answer('1.4.3')).toBe('Partially supports');
  expect(answer('2.1.1')).toBe('Does not support');
  expect(answer('1.2.4')).toBe('Not evaluated');
});
