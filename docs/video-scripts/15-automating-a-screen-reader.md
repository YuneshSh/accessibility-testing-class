# Automating a screen reader: explainer video script

**Length:** about 108 seconds
**Code:** `tests/lessons/15-automating-a-screen-reader.spec.ts`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
| 0:00 | Title card: **Automating a screen reader** (series intro: Accessibility Testing, lesson 15 highlighted) | Automating a screen reader. Lesson 15 of Accessibility Testing. |
| 0:12 | readAloud(page) | A virtual screen reader runs inside the page, and gives you the words as text. |
| 0:24 | group, Contact | So you can check the exact words of the checkout form. |
| 0:36 | invalid | After a mistake, the field says what is wrong, and that it is invalid. |
| 0:48 | ?bug=silent-errors | With silent errors, the words are the same as before. |
| 1:00 | Guidepup | With Guidepup you can also drive the real NVDA and VoiceOver. |
| 1:12 | Many fast, few real | Use the virtual one on every pull request, and the real one for a few journeys. |
| 1:24 | Text overlay: **Interview tip** | A virtual screen reader gives fast regression tests. Real NVDA and VoiceOver runs cover a few key journeys. |
| 1:36 | Closing card | The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/15-automating-a-screen-reader.spec.ts |

## Interview soundbite

> A virtual screen reader gives fast regression tests. Real NVDA and VoiceOver runs cover a few key journeys.
