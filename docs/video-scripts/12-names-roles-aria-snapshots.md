# Names, roles and ARIA snapshots: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/12-names-roles-aria-snapshots.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Names, roles and ARIA snapshots** (series intro: Accessibility Testing, lesson 12 highlighted) | Names, roles and ARIA snapshots. Lesson 12 of Accessibility Testing. |
| 0:12 | toHaveRole, toHaveAccessibleName | For one element, check its role and its name. |
| 0:24 | toMatchAriaSnapshot | For a whole card, compare the accessibility tree with a snapshot. |
| 0:36 | ?bug=dropped-heading | A redesign turns the product names into plain text. It looks exactly the same. |
| 0:48 | Snapshot fails | The snapshot fails, because six headings are gone. The axe scan stays green. |
| 1:00 | /\$\d+/ | Use patterns for prices, and keep snapshots small. |
| 1:12 | Read the diff | And never update a snapshot without reading the difference. |
| 1:24 | Text overlay: **Interview tip** | ARIA snapshots test structure and names, so they survive restyling and catch a lost heading. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/12-names-roles-aria-snapshots.spec.ts |

## Interview soundbite

> ARIA snapshots test structure and names, so they survive restyling and catch a lost heading.
