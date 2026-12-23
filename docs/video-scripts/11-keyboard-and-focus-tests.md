# Keyboard and focus tests: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/11-keyboard-and-focus-tests.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Keyboard and focus tests** (series intro: Accessibility Testing, lesson 11 highlighted) | Keyboard and focus tests. Lesson 11 of Accessibility Testing. |
| 0:12 | tabOrder(page) | Press Tab in a loop, and write down every stop. That is your Tab order, in code. |
| 0:24 | Missing stop | With the fake button, one stop is missing, and the test fails. |
| 0:36 | focusProblems() | At every stop, compare the element with and without focus. No difference means nobody can see it. |
| 0:48 | Into the cart | Open the cart. Focus goes in, and stays in. |
| 1:00 | Escape, back | Press Escape. It closes, and focus goes back to the cart button. |
| 1:12 | Three kinds of cart | One check, and it catches the trap and the lost focus. |
| 1:24 | Text overlay: **Interview tip** | For dialogs I test that focus moves in, stays in, Escape closes, and focus returns to the opener. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/11-keyboard-and-focus-tests.spec.ts |

## Interview soundbite

> For dialogs I test that focus moves in, stays in, Escape closes, and focus returns to the opener.
