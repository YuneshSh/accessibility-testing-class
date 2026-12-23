// Checks for things axe does not report. Each one returns a list of problems; an empty list means fine.
import type { Page } from '@playwright/test';
import { focusIsHidden, focusIsVisible, focused, tabTo } from './keyboard.ts';
import { clippedText, sidewaysScroll } from './display.ts';
import { listen } from './screen-reader.ts';

export interface Heading { level: number; text: string }

export const headings = (page: Page): Promise<Heading[]> =>
  page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((all) => all.filter((h) => (h as HTMLElement).offsetParent).map((h) => ({ level: Number(h.tagName[1]), text: h.textContent!.trim() })));

/** Exactly one h1, and no jump from h1 to h4. */
export async function headingProblems(page: Page): Promise<string[]> {
  const all = await headings(page);
  const problems = all.filter((h) => h.level === 1).length === 1 ? [] : ['the page needs exactly one h1'];
  all.forEach((h, i) => { if (i && h.level > all[i - 1].level + 1) problems.push(`h${all[i - 1].level} is followed by h${h.level}: ${h.text}`); });
  return problems;
}

/** The same link text for different places tells a screen reader user nothing. */
export async function vagueLinks(page: Page): Promise<string[]> {
  const links = await page.getByRole('link').evaluateAll((all) => all.map((a) => ({ text: a.textContent!.trim(), href: (a as HTMLAnchorElement).href })));
  const texts = [...new Set(links.map((l) => l.text))];
  return texts.filter((text) => new Set(links.filter((l) => l.text === text).map((l) => l.href)).size > 1);
}

/** Alt text that is really a file name. */
export const fileNameAlts = (page: Page): Promise<string[]> =>
  page.getByRole('img').evaluateAll((all) => all.map((img) => img.getAttribute('alt') ?? '').filter((alt) => /\.(jpe?g|png|gif|svg|webp)$/i.test(alt)));

/** Data tables with no header cells. */
export const tablesWithoutHeaders = (page: Page): Promise<number> =>
  page.getByRole('table').evaluateAll((all) => all.filter((t) => !t.querySelector('th')).length);

/** Videos with no captions track. A person still has to check that the captions are right. */
export const videosWithoutCaptions = (page: Page): Promise<number> =>
  page.locator('video').evaluateAll((all) => all.filter((v) => !v.querySelector('track[kind=captions]')).length);

/** Fields whose only label is a placeholder, which disappears when you type. axe accepts these. */
export const placeholderOnly = (page: Page): Promise<string[]> =>
  page.getByRole('textbox').evaluateAll((all) => (all as HTMLInputElement[])
    .filter((f) => f.placeholder && !f.labels?.length && !f.ariaLabel && !f.getAttribute('aria-labelledby')).map((f) => f.placeholder));

/** Fields about the user that do not say what they are for, so the browser cannot fill them in. */
export const withoutAutocomplete = (page: Page): Promise<string[]> =>
  page.locator('form[id] input[name]:not([type=checkbox])').evaluateAll((all) => (all as HTMLInputElement[]).filter((f) => !f.autocomplete).map((f) => f.name));

/** Looks clickable (hand cursor), but Tab cannot reach it and it has no role. */
export const fakeButtons = (page: Page): Promise<string[]> =>
  page.locator('div, span').evaluateAll((all) => (all as HTMLElement[])
    .filter((el) => el.offsetParent && getComputedStyle(el).cursor === 'pointer' && el.tabIndex < 0 && !el.closest('a, button, label, [role=option], [role=menu]'))
    .map((el) => el.textContent!.trim()));

/** Animations that still run when the user asked for less motion. */
export async function motionLeft(page: Page): Promise<number> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  return page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
}

/** Go through the page with Tab, then back with Shift+Tab, and look at focus at every stop. */
export async function focusProblems(page: Page, max = 60): Promise<string[]> {
  const problems = new Set<string>();
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let i = 0; i < max; i++) {
      await page.keyboard.press(key);
      const { role, name } = await focused(page);
      if (role === 'page') break;
      if (role === 'video') continue; // the browser draws its own controls and focus
      if (await focusIsHidden(page)) problems.add(`focus is hidden: ${name}`);
      if (!(await focusIsVisible(page))) problems.add(`no visible focus: ${name}`);
    }
  }
  return [...problems];
}

/** Open the cart with the keyboard. Focus must go in, Escape must close it, and focus must come back. */
export async function cartProblems(page: Page): Promise<string[]> {
  const problems: string[] = [];
  const cart = page.getByRole('dialog', { name: 'Your cart' });
  const opener = page.locator('#cart'); // by id: this check must also work when the button has lost its name
  await opener.focus();
  await page.keyboard.press('Enter');
  await cart.waitFor();
  if (!(await cart.evaluate((el) => el.contains(document.activeElement)))) problems.push('focus stays behind the dialog');
  await page.keyboard.press('Escape');
  if (await cart.isVisible()) problems.push('Escape does not close the dialog');
  else if (!(await opener.evaluate((el) => el === document.activeElement))) problems.push('focus does not return to the Cart button');
  return problems;
}

/** What a screen reader hears after you press a button. */
export async function heardAfter(page: Page, button: string): Promise<string[]> {
  const heard = await listen(page);
  await page.getByRole('button', { name: button }).click();
  return heard();
}

export { clippedText, sidewaysScroll, tabTo };
