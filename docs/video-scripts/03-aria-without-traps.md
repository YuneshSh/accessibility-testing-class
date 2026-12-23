# ARIA without the traps: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/03-aria-without-traps.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **ARIA without the traps** (series intro: Accessibility Testing, lesson 03 highlighted) | ARIA without the traps. Lesson 3 of Accessibility Testing. |
| 0:12 | ARIA changes words, not behaviour | ARIA changes what the tree says. It does not change what the page does. |
| 0:24 | aria-label="Item 1" | Trap one. A wrong label replaces the text you see. The button says add to cart, the screen reader says item one. |
| 0:36 | role="button" | Trap two. A role gives a div the name of a button, but Tab still walks past it. |
| 0:48 | aria-hidden | Trap three. Hide a button from screen readers, and Tab stops there in silence. |
| 1:00 | First rule of ARIA | So if an HTML element does the job, use it. |
| 1:12 | aria-expanded | Good ARIA adds what HTML cannot say, such as whether a menu is open. |
| 1:24 | Text overlay: **Interview tip** | The first rule of ARIA is to use native HTML when it does the job. Wrong ARIA is worse than none. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/03-aria-without-traps.spec.ts |

## Interview soundbite

> The first rule of ARIA is to use native HTML when it does the job. Wrong ARIA is worse than none.
