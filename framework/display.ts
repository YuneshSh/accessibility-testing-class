// Display checks: zoom, text spacing, colour contrast and target size.
import type { Page } from '@playwright/test';

/** Contrast ratio of two #rrggbb colours, exactly as WCAG defines it: from 1 (same) to 21 (black on white). */
export function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** 1280 px wide at 400% zoom leaves 320 CSS pixels. How many pixels stick out to the side? (WCAG 1.4.10) */
export async function sidewaysScroll(page: Page, width = 320): Promise<number> {
  await page.setViewportSize({ width, height: 256 });
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

/** Apply the text spacing of WCAG 1.4.12 and list the texts that are cut off by it. */
export async function clippedText(page: Page): Promise<string[]> {
  await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}' });
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main *')]
      .filter((el) => el.textContent?.trim() && getComputedStyle(el).overflowY === 'hidden' && el.scrollHeight > el.clientHeight + 1)
      .map((el) => el.textContent!.trim()));
}

/** Buttons and form fields smaller than 24 by 24 CSS pixels. (WCAG 2.5.8 has exceptions, so look at each one.) */
export async function smallTargets(page: Page, size = 24): Promise<string[]> {
  return page.evaluate((min) =>
    [...document.querySelectorAll<HTMLElement>('button, input:not([type=checkbox]):not([type=radio]), [role=button], [role=tab]')]
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0 && (box.width < min || box.height < min))
      .map(({ el, box }) => `${el.getAttribute('aria-label') ?? el.textContent?.trim()}: ${Math.round(box.width)}x${Math.round(box.height)}`), size);
}
