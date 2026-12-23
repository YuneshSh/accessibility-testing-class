# Your first axe scan: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/09-first-axe-scan.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Your first axe scan** (series intro: Accessibility Testing, lesson 09 highlighted) | Your first axe scan. Lesson 9 of Accessibility Testing. |
| 0:12 | AxeBuilder | Axe is a free scanner for accessibility rules, and it runs inside your Playwright test. |
| 0:24 | withTags(WCAG_AA) | Tags choose the standard you test against. |
| 0:36 | ?bug=all | We planted ten barriers on one page, and ran the scan. |
| 0:48 | 5 of 10 | Axe finds five: missing alt text, low contrast, no label, a button with no name, no page language. |
| 1:00 | The other five | It says nothing about the fake button, the bad alt text, the missing focus, the silent message and the colour. |
| 1:12 | canTabTo() | So add a small keyboard check for what axe cannot see. |
| 1:24 | Text overlay: **Interview tip** | axe finds clear rule failures. No violations does not mean accessible, so I add keyboard and manual checks. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/09-first-axe-scan.spec.ts |

## Interview soundbite

> axe finds clear rule failures. No violations does not mean accessible, so I add keyboard and manual checks.
