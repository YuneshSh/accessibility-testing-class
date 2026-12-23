// The capstone: one audit of one page, with every check from the course. Returns findings a person can read.
import type { Page } from '@playwright/test';
import { scan, needsReview } from './a11y.ts';
import * as checks from './checks.ts';
import { clippedText, sidewaysScroll, smallTargets } from './display.ts';
import { focused, focusIsVisible } from './keyboard.ts';
import { listen } from './screen-reader.ts';

export interface AuditFinding { page: string; wcag: string; check: string; detail: string }

type Check = { name: string; wcag: string; on?: string[]; run(page: Page): Promise<unknown[]> };
const count = (n: number, text: string) => (n > 0 ? [`${n} ${text}`] : []);

const CHECKS: Check[] = [
  { name: 'fake buttons', wcag: '2.1.1', run: checks.fakeButtons },
  { name: 'headings', wcag: '1.3.1', run: checks.headingProblems },
  { name: 'vague links', wcag: '2.4.4', run: checks.vagueLinks },
  { name: 'file names as alt text', wcag: '1.1.1', run: checks.fileNameAlts },
  { name: 'table headers', wcag: '1.3.1', run: async (page) => count(await checks.tablesWithoutHeaders(page), 'table without header cells') },
  { name: 'captions', wcag: '1.2.2', run: async (page) => count(await checks.videosWithoutCaptions(page), 'video without captions') },
  { name: 'placeholder as label', wcag: '3.3.2', run: checks.placeholderOnly },
  { name: 'autocomplete', wcag: '1.3.5', run: checks.withoutAutocomplete },
  { name: 'focus', wcag: '2.4.7', run: async (page) => { await page.setViewportSize({ width: 900, height: 420 }); return checks.focusProblems(page); } },
  {
    name: 'skip link', wcag: '2.4.1', on: ['/', '/products', '/checkout', '/login', '/care', '/account'],
    run: async (page) => { await page.keyboard.press('Tab'); return (await focused(page)).name.startsWith('Skip') ? [] : ['the first Tab stop is not a skip link']; },
  },
  { name: 'cart dialog', wcag: '2.1.2', run: checks.cartProblems },
  {
    name: 'open cart, scanned', wcag: '4.1.2', on: ['/products'],
    run: async (page) => { await page.getByText('Add to cart').first().click(); await page.locator('#cart').click(); return (await scan(page, '#cart-dialog')).map((f) => f.rule); },
  },
  {
    name: 'cart message is announced', wcag: '4.1.3', on: ['/products', '/products/1'],
    run: async (page) => { const heard = await listen(page); await page.getByText('Add to cart').first().click(); return (await heard()).length ? [] : ['nothing is announced']; },
  },
  {
    name: 'form errors', wcag: '3.3.1', on: ['/checkout', '/login'],
    run: async (page) => { await page.locator('form .btn:not(.light)').click(); return (await page.locator('[aria-invalid=true]').count()) ? [] : ['errors are not described in text']; },
  },
  {
    name: 'paste into the password', wcag: '3.3.8', on: ['/login'],
    run: async (page) => ((await page.locator('#password').evaluate((el) => el.dispatchEvent(new ClipboardEvent('paste', { cancelable: true })))) ? [] : ['pasting is blocked']),
  },
  {
    name: 'menu keys', wcag: '2.1.1', on: ['/products'],
    run: async (page) => { await page.getByRole('button', { name: 'Sort' }).press('Enter'); await page.keyboard.press('ArrowDown'); return (await focused(page)).role === 'menuitemradio' ? [] : ['arrow keys do not move in the menu']; },
  },
  { name: 'selected tab', wcag: '4.1.2', on: ['/account'], run: async (page) => ((await page.getByRole('tab', { selected: true }).count()) === 1 ? [] : ['no tab says it is selected']) },
  {
    name: 'page change without a load', wcag: '4.1.3', on: ['/account'],
    run: async (page) => { const before = await page.title(); await page.getByRole('link', { name: 'Return this order' }).click(); return (await page.title()) === before ? ['the title stays the same and focus is lost'] : []; },
  },
  {
    name: 'search suggestions', wcag: '4.1.3', on: ['/products'],
    run: async (page) => { const heard = await listen(page); await page.getByRole('combobox').pressSequentially('po'); return (await heard()).length ? [] : ['suggestions are not announced']; },
  },
  { name: 'target size', wcag: '2.5.8', run: smallTargets },
  { name: 'reduced motion', wcag: '2.2.2', run: async (page) => count(await checks.motionLeft(page), 'animation still running') },
  {
    name: 'focus in forced colours', wcag: '2.4.7',
    run: async (page) => { await page.emulateMedia({ forcedColors: 'active' }); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); return (await focusIsVisible(page)) ? [] : ['focus is invisible in forced colours']; },
  },
  { name: 'zoom to 400%', wcag: '1.4.10', run: async (page) => count(await sidewaysScroll(page), 'px stick out at 320 px') },
  { name: 'text spacing', wcag: '1.4.12', run: async (page) => { await page.setViewportSize({ width: 320, height: 800 }); return clippedText(page); } },
];

/** Run axe and every check that fits this page (or `only` one of them). Each check starts from a fresh page, so they cannot disturb each other. */
export async function audit(page: Page, path: string, bug = '', only?: string): Promise<{ findings: AuditFinding[]; review: string[] }> {
  const open = async () => {
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(bug ? `${path}?bug=${bug}` : path);
    await page.evaluate(() => sessionStorage.clear());
  };
  await open();
  const findings: AuditFinding[] = (await scan(page)).map((f) => ({ page: path, wcag: f.wcag[0] ?? '', check: `axe: ${f.rule}`, detail: `${f.help} (${f.targets.join(', ')})` }));
  const review = await needsReview(page);
  for (const check of CHECKS.filter((c) => (!c.on || c.on.includes(path)) && (!only || c.name === only))) {
    await open();
    for (const detail of await check.run(page)) findings.push({ page: path, wcag: check.wcag, check: check.name, detail: String(detail) });
  }
  return { findings, review };
}

export const auditReport = (findings: AuditFinding[], forPeople: string[]) => `# Accessibility audit of Grow Shop

${findings.length ? `${findings.length} findings on ${new Set(findings.map((f) => f.page)).size} pages.` : 'The automated checks found nothing.'}

| Page | WCAG | Check | What we saw |
|---|---|---|---|
${findings.map((f) => `| ${f.page} | ${f.wcag} | ${f.check} | ${f.detail.replaceAll('|', '/')} |`).join('\n')}

## Still for a person

${forPeople.map((item) => `- [ ] ${item}`).join('\n')}
`;
