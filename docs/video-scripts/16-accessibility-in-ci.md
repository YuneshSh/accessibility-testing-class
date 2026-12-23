# Accessibility in CI: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/16-accessibility-in-ci.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Accessibility in CI** (series intro: Accessibility Testing, lesson 16 highlighted) | Accessibility in CI. Lesson 16 of Accessibility Testing. |
| 0:12 | Net 1: lint | Three nets. First, a linter reads the code before a browser is even open. |
| 0:24 | Net 2: axe | Second, axe on every pull request, and only new problems block it. |
| 0:36 | Net 3: the list | Third, the list of known issues is checked too. It may only get shorter. |
| 0:48 | axe, Lighthouse, Pa11y | We ran three tools on the same broken page. Each found the same five barriers. |
| 1:00 | Score: 100 | Then we left only the other five. Lighthouse gave the page one hundred points. |
| 1:12 | Not a certificate | And you still cannot buy anything with a keyboard. A score is not a certificate. |
| 1:24 | Text overlay: **Interview tip** | Lint in the editor, axe on pull requests, block only new issues, and never read a score of 100 as accessible. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/16-accessibility-in-ci.spec.ts |

## Interview soundbite

> Lint in the editor, axe on pull requests, block only new issues, and never read a score of 100 as accessible.
