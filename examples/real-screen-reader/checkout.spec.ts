// Lesson 15, part 2: the same check with a real screen reader. NVDA on Windows, VoiceOver on macOS.
import { screenReaderTest as test } from '@guidepup/playwright';
import { expect } from '@playwright/test';

test('a real screen reader reads the product page', async ({ page, screenReader }) => {
  await page.goto('/products/1', { waitUntil: 'load' });
  await page.getByRole('heading', { name: 'Monstera' }).waitFor();
  await screenReader.navigateToWebContent();

  const isButton = (phrase: string) => /add to cart/i.test(phrase) && /button/i.test(phrase);
  for (let i = 0; i < 40 && !isButton(await screenReader.lastSpokenPhrase()); i++) await screenReader.next();

  const said = (await screenReader.spokenPhraseLog()).join('\n');
  console.log(said);
  expect(said).toMatch(/Sale price/i);
  expect(await screenReader.lastSpokenPhrase()).toMatch(/add to cart/i); // the exact words differ between NVDA and VoiceOver
});
