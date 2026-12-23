// The shared accessibility helpers: open a page, scan it with axe, compare with the known issues.
import { test as base, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

/** WCAG 2.2 level AA means: every A and AA rule from 2.0, 2.1 and 2.2. */
export const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Every page of the shop. New page? Add it here and it gets scanned. */
export const PAGES = ['/', '/products', '/products/1', '/checkout', '/login', '/care', '/account'];

export interface Finding { rule: string; impact: string; help: string; helpUrl: string; wcag: string[]; targets: string[] }
export interface KnownIssue { page: string; rule: string; target: string; ticket: string; until: string }

/** "wcag143" -> "1.4.3", "wcag1412" -> "1.4.12" */
export function criterion(tag: string) {
  const match = tag.match(/^wcag(\d)(\d)(\d+)$/);
  return match ? match.slice(1).join('.') : undefined;
}

/** Scan the page, or only one part of it, for WCAG 2.2 AA problems. */
export async function scan(page: Page, part?: string): Promise<Finding[]> {
  const builder = new AxeBuilder({ page }).withTags(WCAG_AA);
  if (part) builder.include(part);
  const { violations } = await builder.analyze();
  return violations.map((v) => ({
    rule: v.id, impact: v.impact ?? 'minor', help: v.help, helpUrl: v.helpUrl,
    wcag: v.tags.map(criterion).filter((c) => c !== undefined),
    targets: v.nodes.map((node) => node.target.join(' ')),
  }));
}

/** What axe could not decide. "Needs review" is work for a person, not a pass. */
export async function needsReview(page: Page): Promise<string[]> {
  const { incomplete } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  return incomplete.map((r) => r.id).sort();
}

export const rules = (findings: Finding[]) => findings.map((f) => f.rule).sort();

/** Remove what is already on the known issues list. An entry that is out of date no longer hides anything. */
export function onlyNew(path: string, findings: Finding[], known: KnownIssue[], today = new Date()): Finding[] {
  const active = known.filter((k) => k.page === path && new Date(k.until) >= today);
  return findings
    .map((f) => ({ ...f, targets: f.targets.filter((t) => !active.some((k) => k.rule === f.rule && k.target === t)) }))
    .filter((f) => f.targets.length > 0);
}

export const knownIssues = (): KnownIssue[] => JSON.parse(readFileSync(new URL('../data/known-issues.json', import.meta.url), 'utf8'));

/** Findings in words, one line each, for a failure message or a report. */
export const explain = (findings: Finding[]) =>
  findings.map((f) => `[${f.impact}] ${f.rule} (${f.wcag.join(', ')}): ${f.help}\n    ${f.targets.join('\n    ')}`).join('\n');

/**
 * `test` with one extra: shop.
 *   await shop.open('/care', 'read-more')   opens a page, with a planted barrier if you name one
 *   await shop.expectAccessible()           fails, in plain words, if axe finds something new
 */
export const test = base.extend<{ shop: { open(path: string, bug?: string): Promise<void>; expectAccessible(part?: string): Promise<void> } }>({
  shop: async ({ page }, use, testInfo) => {
    let path = '/';
    await use({
      async open(to, bug) {
        path = to;
        await page.goto(bug ? `${to}?bug=${bug}` : to);
      },
      async expectAccessible(part) {
        const found = onlyNew(path, await scan(page, part), knownIssues());
        await testInfo.attach('axe-findings.json', { body: JSON.stringify(found, null, 2), contentType: 'application/json' });
        expect(found.length, `new accessibility problems on ${path}:\n${explain(found)}`).toBe(0);
      },
    });
  },
});

export { expect, type Locator, type Page };
