/**
 * Lesson 18: capstone, audit Grow Shop.
 *
 * Everything together: axe, keyboard, focus, dialogs, live messages, zoom, motion and content checks on every page,
 * one report at the end. The healthy shop has no findings. With every barrier switched on, see how far the checks get,
 * and what is still left for a person.
 */
import { test, expect, PAGES, scan } from '../../framework/a11y.ts';
import { audit, auditReport, type AuditFinding } from '../../framework/audit.ts';

const FOR_PEOPLE = [
  'Is the sale price clear without colour? (1.4.1)',
  'Does signing in need a puzzle or a good memory? (3.3.8)',
  'Is anything asked twice? (3.3.7)',
  'Is text in another language marked? (3.1.2)',
  'Are the alt texts and captions true and useful? (1.1.1, 1.2.2)',
  'Buy one plant with NVDA or VoiceOver, with your eyes closed',
];

for (const path of PAGES) {
  test(`${path}: the audit of the healthy shop finds nothing`, async ({ page }) => {
    const { findings } = await audit(page, path);
    expect(findings, auditReport(findings, [])).toEqual([]);
  });
}

// "What the barrier is" -> "the check that must catch it". A check that never fires is not a check.
const CAUGHT_BY: [page: string, bug: string, check: string][] = [
  ['/products/1', 'no-alt', 'axe: image-alt'], ['/products/1', 'low-contrast', 'axe: color-contrast'], ['/products/1', 'no-label', 'axe: label'],
  ['/products/1', 'no-name', 'axe: button-name'], ['/products/1', 'no-lang', 'axe: html-has-lang'], ['/products/1', 'div-button', 'fake buttons'],
  ['/products/1', 'bad-alt', 'file names as alt text'], ['/products/1', 'no-focus', 'focus'], ['/products/1', 'silent-toast', 'cart message is announced'],
  ['/', 'ignores-motion', 'reduced motion'], ['/', 'no-skip-link', 'skip link'],
  ['/products', 'wrong-label', 'axe: label-content-name-mismatch'], ['/products', 'search-silent', 'search suggestions'], ['/products', 'menu-no-arrows', 'menu keys'],
  ['/products', 'tiny-targets', 'target size'], ['/products', 'no-reflow', 'zoom to 400%'], ['/products', 'clipped-text', 'text spacing'],
  ['/products', 'sticky-header', 'focus'], ['/products', 'shadow-focus', 'focus in forced colours'],
  ['/products', 'cart-trap', 'cart dialog'], ['/products', 'cart-focus', 'cart dialog'], ['/products', 'cart-no-name', 'open cart, scanned'],
  ['/checkout', 'silent-errors', 'form errors'], ['/checkout', 'placeholder-label', 'placeholder as label'], ['/checkout', 'no-autocomplete', 'autocomplete'],
  ['/login', 'no-paste', 'paste into the password'],
  ['/care', 'read-more', 'vague links'], ['/care', 'skipped-heading', 'headings'], ['/care', 'table-no-headers', 'table headers'], ['/care', 'no-captions', 'captions'],
  ['/account', 'tabs-no-state', 'selected tab'], ['/account', 'silent-page-change', 'page change without a load'],
];
for (const [path, bug, check] of CAUGHT_BY) {
  test(`the audit catches ${bug}`, async ({ page }) => {
    const { findings } = await audit(page, path, bug, check);
    expect(findings.map((f) => f.check)).toContain(check);
  });
}

// Five barriers are left. They need a person, or a snapshot of how the page should be (lesson 12).
const MISSED = [['/products/1', 'colour-only'], ['/login', 'puzzle'], ['/checkout', 'ask-twice'], ['/care', 'no-part-lang'], ['/products', 'dropped-heading']];
for (const [path, bug] of MISSED) {
  test(`the audit misses ${bug}: this one is yours`, async ({ page }) => {
    const { findings } = await audit(page, path, bug);
    expect(findings).toEqual([]);
  });
}

test('for comparison: an axe scan alone catches 7 of the 37', async ({ page, shop }) => {
  const caught: string[] = [];
  const every = [...CAUGHT_BY, ...MISSED];
  for (const [path, bug] of every) {
    await shop.open(path, bug);
    if ((await scan(page)).length) caught.push(bug);
  }
  console.log(`audit: ${CAUGHT_BY.length} of ${every.length}, axe alone: ${caught.length} (${caught.join(', ')})`);
  expect(every).toHaveLength(37);
  expect(caught).toHaveLength(7);
});

test('the audit report', async ({ page }, testInfo) => {
  test.slow(); // two pages, about twenty checks each
  const all: AuditFinding[] = [];
  for (const path of ['/products/1', '/checkout']) all.push(...(await audit(page, path, 'all')).findings);
  const report = auditReport(all, FOR_PEOPLE);
  await testInfo.attach('audit-report.md', { body: report, contentType: 'text/markdown' });
  console.log(report);
  expect(report).toContain('| /products/1 | 2.1.1 | fake buttons | Add to cart |');
  expect(report).toContain('- [ ] Buy one plant with NVDA or VoiceOver');
});
