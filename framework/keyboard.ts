// Keyboard checks: where Tab goes, whether you can get out again, and whether you can see where you are.
import type { Page } from '@playwright/test';

export interface Stop { role: string; name: string }

/** The name and role of whatever has focus, in the words a tester would use. */
export async function focused(page: Page): Promise<Stop> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return { role: 'page', name: '' };
    const labelledBy = el.getAttribute('aria-labelledby');
    const label = (el as HTMLInputElement).labels?.[0];
    const name = (labelledBy && document.getElementById(labelledBy)?.textContent) || el.getAttribute('aria-label') || label?.textContent || el.textContent || '';
    const byTag: Record<string, string> = { A: 'link', BUTTON: 'button', INPUT: 'field', VIDEO: 'video' };
    return { role: el.getAttribute('role') ?? byTag[el.tagName] ?? el.tagName.toLowerCase(), name: name.trim() };
  });
}

/** Press Tab until focus leaves the page or comes back to the start, and write down every stop. */
export async function tabOrder(page: Page, max = 60): Promise<string[]> {
  const stops: string[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const { role, name } = await focused(page);
    if (role === 'page') break;
    const stop = `${role}: ${name}`;
    if (stops.length > 1 && stop === stops[0]) break;
    stops.push(stop);
  }
  return stops;
}

/** Press Tab until this name has focus. False if it never does. */
export async function tabTo(page: Page, name: string, max = 60): Promise<boolean> {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if ((await focused(page)).name.startsWith(name)) return true;
  }
  return false;
}

/** Does the focused element look different from the same element without focus? */
export async function focusIsVisible(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const look = () => {
      const s = getComputedStyle(el);
      const outline = s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`;
      if (matchMedia('(forced-colors: active)').matches) return outline; // shadows and backgrounds are not painted there
      return [outline, s.boxShadow, s.backgroundColor, s.borderColor, s.textDecorationLine].join('|');
    };
    const withFocus = look();
    el.blur();
    const without = look();
    el.focus({ preventScroll: true });
    return withFocus !== without;
  });
}

/** Is the focused element completely hidden behind something else, such as a sticky header? (WCAG 2.4.11) */
export async function focusIsHidden(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const r = el.getBoundingClientRect();
    const points = [0.05, 0.5, 0.95].flatMap((x) => [0.05, 0.5, 0.95].map((y) => [r.left + r.width * x, r.top + r.height * y]));
    return points.every(([x, y]) => {
      const top = document.elementFromPoint(x, y);
      return !top || !(el.contains(top) || top.contains(el));
    });
  });
}
