# The accessibility tree: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/02-accessibility-tree.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **The accessibility tree** (series intro: Accessibility Testing, lesson 02 highlighted) | The accessibility tree. Lesson 2 of Accessibility Testing. |
| 0:12 | Page and tree | The browser builds a second version of every page, for screen readers: the accessibility tree. |
| 0:24 | Role, name, state | Each item has a role, a name and a state. Button, save Monstera, not pressed. |
| 0:36 | <button> | A real button brings all of that, and keyboard support, for free. |
| 0:48 | <div onclick> | A clickable div looks the same, and in the tree it is only text. |
| 1:00 | getByRole() | Get by role searches the same tree. So a role locator is a small accessibility check. |
| 1:12 | ariaSnapshot() | And you can print the tree as text, to see what a screen reader gets. |
| 1:24 | Text overlay: **Interview tip** | Assistive technology reads roles, names and states from the accessibility tree, and getByRole searches the same tree. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/02-accessibility-tree.spec.ts |

## Interview soundbite

> Assistive technology reads roles, names and states from the accessibility tree, and getByRole searches the same tree.
