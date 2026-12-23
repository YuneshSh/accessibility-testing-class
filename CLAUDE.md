# Rules for AI coding assistants in this repo

This file is read by Claude Code at the start of every session. AGENTS.md has the same rules for OpenAI Codex and other agents. Keep the two in sync.

## Project
- Playwright Test + TypeScript. The app under test is `app/server.mjs` (Grow Shop, port 3600). Start it with `npm run app`; `npx playwright test` starts it for you.
- Lessons live in `tests/lessons/NN-*.spec.ts`. Shared code lives in `framework/`.
- `docs/video-scripts/` is generated: edit `scripts/build-docs.mjs` and run `npm run docs`.

## The app
- Every page is accessible unless a barrier is switched on with `?bug=<name>`. Never fix a planted barrier.
- Use native HTML first. Add ARIA only when HTML has no element or attribute for it.
- `/products/1` has exactly ten barriers, and lesson 09 depends on that. New barriers go in `app/pages.mjs`.

## Writing tests
- Every test has at least one `expect()`. A test that cannot fail is not a test.
- In lessons, locate with `getByRole`, `getByLabel`, `getByText`, `getByTestId`. No CSS classes, no `nth()`.
- Never `page.waitForTimeout()`. Use web-first assertions. No `test.only`, no `{ force: true }`.
- "axe passes" never means "accessible". Do not write that in a test name, a comment or a report.
- Do not add to `data/known-issues.json` to make a test pass. Ask a person first.

## Before you say you are done
- Run `npx playwright test <the file you changed>` and make sure it passes.
- Show that a new check fails: run it with the matching barrier switched on.
