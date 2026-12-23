/**
 * Lesson 01: WCAG 2.2 for testers.
 *
 * WCAG is the list of requirements ("success criteria") behind most accessibility laws. Level AA is the usual goal,
 * and it includes level A: 55 criteria in WCAG 2.2. You do not test "WCAG". You turn one criterion into test cases.
 */
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
import { test, expect, criterion, WCAG_AA } from '../../framework/a11y.ts';
import { smallTargets } from '../../framework/display.ts';

interface Criterion { id: string; name: string; level: 'A' | 'AA'; principle: string; new: boolean }
const criteria: Criterion[] = JSON.parse(readFileSync(new URL('../../data/wcag22.json', import.meta.url), 'utf8'));

test('WCAG 2.2 AA is 55 success criteria under four principles', () => {
  expect(criteria).toHaveLength(55);
  expect(criteria.filter((c) => c.level === 'A')).toHaveLength(31);
  expect(criteria.filter((c) => c.level === 'AA')).toHaveLength(24);
  expect([...new Set(criteria.map((c) => c.principle))]).toEqual(['Perceivable', 'Operable', 'Understandable', 'Robust']);
});

test('six of the A and AA criteria are new in 2.2', () => {
  expect(criteria.filter((c) => c.new).map((c) => c.name)).toEqual([
    'Focus Not Obscured (Minimum)', 'Dragging Movements', 'Target Size (Minimum)', 'Consistent Help', 'Redundant Entry', 'Accessible Authentication (Minimum)',
  ]);
});

test('axe has rules for fewer than half of them', () => {
  const tags = axe.getRules(WCAG_AA).filter((rule) => !rule.tags.includes('experimental') && !rule.tags.includes('deprecated')).flatMap((rule) => rule.tags.map(criterion));
  const covered = criteria.filter((c) => tags.includes(c.id));
  console.log(`axe ${axe.version} has a rule for ${covered.length} of ${criteria.length} criteria: ${covered.map((c) => c.id).join(', ')}`);
  expect(covered.length).toBeGreaterThan(15);
  expect(covered.length).toBeLessThan(criteria.length / 2);
});

// One criterion, 3.3.8 Accessible Authentication, turned into three test cases.
test.describe('3.3.8: signing in must not be a memory test', () => {
  test('case 1: a password manager can fill the form', async ({ page, shop }) => {
    await shop.open('/login');
    await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'username');
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('autocomplete', 'current-password');
  });

  test('case 2: you can paste the password', async ({ page, shop }) => {
    const pasteIsAllowed = () => page.getByLabel('Password', { exact: true }).evaluate((el) => el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true })));
    await shop.open('/login');
    expect(await pasteIsAllowed()).toBe(true);
    await shop.open('/login', 'no-paste');
    expect(await pasteIsAllowed()).toBe(false);
  });

  test('case 3: there is no puzzle to solve', async ({ page, shop }) => {
    await shop.open('/login');
    await expect(page.getByRole('textbox')).toHaveCount(2); // email and password, nothing else
    await shop.open('/login', 'puzzle');
    await expect(page.getByLabel(/7 times 8/)).toBeVisible();
  });
});

test('2.5.8: buttons are at least 24 by 24 pixels', async ({ page, shop }) => {
  await shop.open('/products');
  expect(await smallTargets(page)).toEqual([]);
  await shop.open('/products', 'tiny-targets');
  expect(await smallTargets(page)).toContain('Save Monstera: 18x18');
});
