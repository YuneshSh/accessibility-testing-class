# Dialogs, menus, tabs and live updates: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/13-dialogs-menus-live-updates.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Dialogs, menus, tabs and live updates** (series intro: Accessibility Testing, lesson 13 highlighted) | Dialogs, menus, tabs and live updates. Lesson 13 of Accessibility Testing. |
| 0:12 | Arrow keys, Escape | Every widget has its keys. In a menu, arrows move and Escape closes. |
| 0:24 | selected | Tabs must say which one is selected. A colour is not enough. |
| 0:36 | 1 suggestion | A search box says how many suggestions there are. |
| 0:48 | Added to cart | Added to cart appears on the screen. But did anybody hear it? |
| 1:00 | role="status" | A live region reads the change out loud. Without it, silence. |
| 1:12 | New title, new focus | And when the page changes without loading, update the title and move focus to the heading. |
| 1:24 | Text overlay: **Interview tip** | For each widget I test its keys and states, and that every change without a page load is announced. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/13-dialogs-menus-live-updates.spec.ts |

## Interview soundbite

> For each widget I test its keys and states, and that every change without a page load is announced.
