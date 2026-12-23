/**
 * Lesson 16: accessibility in CI.
 *
 * Three nets, cheapest first: a lint rule in the editor, axe on every pull request, a known issues list so that
 * only new problems block. Lighthouse and Pa11y find much the same as axe: a score of 100 is not "accessible".
 */
import { readFileSync } from 'node:fs';
import { ESLint } from 'eslint';
import { test, expect, knownIssues, onlyNew, rules, scan, type KnownIssue } from '../../framework/a11y.ts';

const lint = async (file: string) => (await new ESLint().lintFiles([file]))[0].messages.map((m) => m.ruleId);

test('net 1: the linter reads the code, no browser needed', async () => {
  expect(await lint('examples/react/ProductCard.jsx')).toEqual([
    'jsx-a11y/alt-text', 'jsx-a11y/heading-has-content', 'jsx-a11y/click-events-have-key-events',
    'jsx-a11y/no-static-element-interactions', 'jsx-a11y/anchor-is-valid', 'jsx-a11y/no-autofocus',
  ]);
  expect(await lint('examples/react/ProductCard.fixed.jsx')).toEqual([]);
});

test('net 2: a pull request with one old and one new problem', async ({ page, shop }) => {
  const known: KnownIssue[] = [{ page: '/products/1', rule: 'color-contrast', target: '#note', ticket: 'SHOP-212', until: '2099-12-31' }];
  await shop.open('/products/1', 'low-contrast');
  expect(onlyNew('/products/1', await scan(page), known)).toEqual([]); // old: the pull request may go in
  await shop.open('/products/1', 'low-contrast,no-name');
  expect(rules(onlyNew('/products/1', await scan(page), known))).toEqual(['button-name']); // new: it stops here
});

test('net 3: the list itself is checked', () => {
  for (const issue of knownIssues()) {
    expect(issue.ticket, 'every known issue has a ticket').toBeTruthy();
    expect(new Date(issue.until).getTime(), `${issue.ticket} is out of date`).toBeGreaterThan(Date.now());
  }
  expect(knownIssues().length, 'the list may only get shorter').toBeLessThanOrEqual(0);
});

test('axe, Lighthouse and Pa11y on the same broken page', () => {
  const { planted, tools, otherFiveOnly } = JSON.parse(readFileSync('data/tool-comparison.json', 'utf8'));
  for (const { tool, found } of tools) {
    console.log(`${tool}: ${found.length} of ${planted.length}`);
    expect(found).toHaveLength(5);
    expect(found).not.toContain('div-button'); // you cannot buy with a keyboard, and no tool says so
  }
  expect(otherFiveOnly.lighthouseScore).toBe(100); // five barriers on the page, and a perfect score
});
