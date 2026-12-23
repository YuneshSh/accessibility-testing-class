// A virtual screen reader inside the page: what would be read out, without installing a screen reader.
// It follows the specs, not one real product. Check the important journeys with real NVDA or VoiceOver too.
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const main = createRequire(import.meta.url).resolve('@guidepup/virtual-screen-reader');
const CODE = readFileSync(path.join(path.dirname(main), '../esm/index.browser.js'), 'utf8');
const URL_IN_PAGE = '/__virtual-screen-reader.js';

type Virtual = { start(o: object): Promise<void>; next(): Promise<void>; stop(): Promise<void>; lastSpokenPhrase(): Promise<string>; spokenPhraseLog(): Promise<string[]> };

/** Read a part of the page from top to bottom and return every phrase. */
export async function readAloud(page: Page, part = 'main', max = 200): Promise<string[]> {
  await page.route(`**${URL_IN_PAGE}`, (route) => route.fulfill({ contentType: 'text/javascript', body: CODE }));
  return page.evaluate(async ([url, selector, limit]) => {
    const { virtual } = (await import(url as string)) as { virtual: Virtual };
    await virtual.start({ container: document.querySelector(selector as string)! });
    const first = await virtual.lastSpokenPhrase();
    for (let i = 0; i < (limit as number); i++) {
      await virtual.next();
      if ((await virtual.lastSpokenPhrase()) === first) break; // back at the top
    }
    const said = await virtual.spokenPhraseLog();
    await virtual.stop();
    return said.at(-1) === first ? said.slice(0, -1) : said;
  }, [URL_IN_PAGE, part, max] as const);
}

/**
 * Collect everything the page announces by itself through live regions (role="status", role="alert", aria-live).
 * Start it before the action, then read the result: `const heard = await listen(page); ...; await heard()`.
 */
export async function listen(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const log: string[] = ((window as never as { heard: string[] }).heard = []);
    const live = '[role=status],[role=alert],[role=log],[aria-live=polite],[aria-live=assertive]';
    new MutationObserver((changes) => {
      for (const change of changes) {
        const node = change.target instanceof Element ? change.target : change.target.parentElement;
        const text = node?.closest(live)?.textContent?.trim();
        if (text && log.at(-1) !== text) log.push(text);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  return () => page.evaluate(() => (window as never as { heard: string[] }).heard);
}
