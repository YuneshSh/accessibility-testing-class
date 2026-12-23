# Scans that scale: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/10-scans-that-scale.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Scans that scale** (series intro: Accessibility Testing, lesson 10 highlighted) | Scans that scale. Lesson 10 of Accessibility Testing. |
| 0:12 | shop.expectAccessible() | Put the scan in one fixture, and give it a list of pages. |
| 0:24 | Closed cart: pass | The page passes. But axe only checks what is on the screen. |
| 0:36 | Open cart: fail | Open the cart and scan again. Now it finds a button with no name. |
| 0:48 | Needs review | Some results say needs review. That is not a pass. Somebody has to look. |
| 1:00 | known-issues.json | Old problems go on a list, with a ticket and an end date. |
| 1:12 | Only new problems | So a pull request fails for what it breaks, not for the past. |
| 1:24 | Text overlay: **Interview tip** | I scan every page and every open state, block only new problems, and give each known issue a ticket and an end date. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/10-scans-that-scale.spec.ts |

## Interview soundbite

> I scan every page and every open state, block only new problems, and give each known issue a ticket and an end date.
