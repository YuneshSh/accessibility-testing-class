# Forms, errors and login: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/07-forms-errors-login.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Forms, errors and login** (series intro: Accessibility Testing, lesson 07 highlighted) | Forms, errors and login. Lesson 7 of Accessibility Testing. |
| 0:12 | Place order, empty | Send the form empty. Do you learn what went wrong, and where? |
| 0:24 | There are 5 problems | The good form moves focus to a summary, and every message links to its field. |
| 0:36 | ?bug=silent-errors | The bad form shows a red border. A screen reader user hears nothing, and axe finds nothing. |
| 0:48 | Placeholder | A placeholder is not a label. It is gone as soon as you type. |
| 1:00 | Same as delivery | Do not ask for the same address twice. |
| 1:12 | Paste allowed | And let people paste a password. Signing in must not be a memory test. |
| 1:24 | Text overlay: **Interview tip** | An accessible error is text, says how to fix it, is tied to its field, and is announced. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/07-forms-errors-login.spec.ts |

## Interview soundbite

> An accessible error is text, says how to fix it, is tied to its field, and is announced.
