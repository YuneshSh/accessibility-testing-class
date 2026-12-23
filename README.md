# Accessibility Testing: practice class

Learn accessibility testing by doing it, with **Playwright + TypeScript**: what WCAG 2.2 asks for, how to test with a keyboard and a screen reader, and how to automate the parts a machine can check. Nineteen lessons, each one a test file you can run.

The app under test is a small plant shop with **37 planted barriers**. Every page is built to be accessible until you switch a barrier on, so you can see each problem, feel it with a keyboard, and watch a test catch it.

Part of [Grow by jobbit.me](https://grow.jobbit.me). No accounts, no API keys, nothing to pay for.

## Quick start

```bash
git clone https://github.com/YuneshSh/accessibility-testing-class.git
cd accessibility-testing-class
npm ci
npx playwright install chromium

npx playwright test                                   # everything, about a minute
npx playwright test tests/lessons/09-first-axe-scan.spec.ts   # one lesson
npm run app                                           # open the shop: http://localhost:3600
BUG=div-button npm run app                            # the shop with a barrier switched on
```

Try this first: open `http://localhost:3600/products/1?bug=div-button`, put your mouse away, and buy the plant.

## Planted barriers

Add `?bug=<name>` to the page, or start the app with `BUG=<name>`. Combine them with commas. `all` switches on every barrier of that page.

| Barrier | Page | What goes wrong | Caught in |
|---|---|---|---|
| `no-alt`, `low-contrast`, `no-label`, `no-name`, `no-lang` | `/products/1` | the five that axe finds | 09 |
| `div-button` | `/products/1` | "Add to cart" is a clickable div | 00, 02, 09, 11 |
| `bad-alt` | `/products/1` | the alt text is a file name | 05, 08 |
| `no-focus` | `/products/1` | the focus outline is removed | 04, 11 |
| `silent-toast` | `/products/1` | "Added to cart" is not announced | 13 |
| `colour-only` | `/products/1` | the sale price is shown by colour alone | 06 |
| `cart-trap`, `cart-focus`, `cart-no-name` | every page with a cart button | no way out of the cart, focus stays behind, icon buttons with no name | 04, 10, 11, 15 |
| `no-skip-link`, `sticky-header`, `shadow-focus` | every page except `/products/1` | no way past the menu, focus hidden behind the header, focus invisible in forced colours | 04, 14 |
| `wrong-label` | `/products` | aria-label replaces the visible text | 03 |
| `dropped-heading` | `/products` | product names are no longer headings | 12 |
| `search-silent`, `menu-no-arrows` | `/products` | suggestions are not announced, menu ignores the keyboard | 13 |
| `tiny-targets`, `no-reflow`, `clipped-text` | `/products` | 18 px buttons, breaks at 400% zoom, text cut off | 01, 06, 10, 14 |
| `ignores-motion` | `/` | keeps moving with reduced motion on | 06 |
| `silent-errors`, `placeholder-label`, `ask-twice`, `no-autocomplete` | `/checkout` | a red border and nothing else, no labels, same address twice, no autofill | 07, 15 |
| `no-paste`, `puzzle` | `/login` | you must remember and calculate to sign in | 01 |
| `read-more`, `skipped-heading`, `table-no-headers`, `no-part-lang`, `no-captions` | `/care` | content nobody can navigate or understand | 08, 10 |
| `tabs-no-state`, `silent-page-change` | `/account` | no tab says "selected", the screen changes in silence | 13 |

## Project structure

```
app/                  Grow Shop, Node only: server.mjs (product page), pages.mjs (the rest), public/ (CSS and scripts)
tests/lessons/        lessons 00-18, one spec each
framework/
  a11y.ts             the shop fixture, axe scans, known issues
  keyboard.ts         Tab order, visible focus, hidden focus
  checks.ts           what axe does not report: headings, links, alt text, dialogs, live messages
  display.ts          contrast, zoom, text spacing, target size
  screen-reader.ts    a virtual screen reader, and a listener for live messages
  report.ts           severity, bug reports, conformance reports
  audit.ts            the capstone audit
data/                 the 55 WCAG 2.2 A and AA criteria, known issues, a tool comparison
examples/             React components for the linter, tests with a real screen reader
docs/video-scripts/   one narration script per lesson
```

## How a lesson works

Every lesson shows the good page and the broken page with the same check:

```ts
test('five "Read more" links go to five different places', async ({ page, shop }) => {
  await shop.open('/care');
  expect(await vagueLinks(page)).toEqual([]);
  await shop.open('/care', 'read-more');
  expect(await vagueLinks(page)).toEqual(['Read more']);
});
```

A check that never fails proves nothing, so each one is shown failing on purpose.

---

## Lesson map

| # | Lesson | You learn |
|---|--------|-----------|
| **Part 1** | **Foundations** | |
| 00 | What accessibility is, and why testers own part of it | buy a plant with the mouse unplugged |
| 01 | WCAG 2.2 for testers | principles, levels, what is new in 2.2, the laws, one criterion into three test cases |
| 02 | The accessibility tree | roles, names, states, and why getByRole is a small accessibility check |
| 03 | ARIA without the traps | the first rule of ARIA, wrong labels, role without behaviour |
| **Part 2** | **Testing by hand** | |
| 04 | Keyboard testing | Tab order, visible focus, traps, skip links, sticky headers |
| 05 | Screen reader testing | NVDA and VoiceOver basics, headings, landmarks, phones |
| 06 | Colour, zoom and motion | contrast, colour alone, 400% zoom, text spacing, reduced motion |
| 07 | Forms, errors and login | labels, error messages, redundant entry, accessible authentication |
| 08 | Content and media | alt text, headings, links, tables, language, captions |
| **Part 3** | **Automating with Playwright** | |
| 09 | Your first axe scan | what axe finds and what it cannot see |
| 10 | Scans that scale | a fixture, every page, open states, needs review, known issues |
| 11 | Keyboard and focus tests | Tab order in code, focus in, focus back |
| 12 | Names, roles and ARIA snapshots | toHaveAccessibleName, toHaveRole, toMatchAriaSnapshot |
| 13 | Dialogs, menus, tabs and live updates | keys and states per widget, announcements, page changes without a load |
| 14 | Display settings in code | zoom, motion, forced colours, spacing, target size |
| 15 | Automating a screen reader | a virtual one everywhere, NVDA and VoiceOver with Guidepup |
| **Part 4** | **Accessibility in a team** | |
| 16 | Accessibility in CI | lint rules, axe on pull requests, Lighthouse and Pa11y compared |
| 17 | Bug reports and audits | severity by user impact, sampling pages, VPAT and ACR |
| 18 | Capstone: audit Grow Shop | every check, every page, one report |

**Related tracks:** AI for accessibility findings in [AI in Testing](https://github.com/YuneshSh/ai-in-testing-class) (lesson 08), quality gates in [CI/CD for QEs](https://github.com/YuneshSh/cicd-for-qe-class) (lesson 10), Playwright basics in the [Playwright class](https://github.com/YuneshSh/playwright-class).

**Java or Python?** The ideas are the same. Use [axe-core for Java](https://github.com/dequelabs/axe-core-maven-html) with Selenium or Playwright, and [axe-playwright-python](https://github.com/pamelafox/axe-playwright-python) with pytest.

---

## Interview questions & answers

### General

**What is accessibility testing?**
Checking that people with disabilities can use the product: with a keyboard, a screen reader, zoom, captions, or a different way of seeing colour. It combines automated scans, checks by hand, and feedback from disabled users.

**How much of it can you automate?**
A part. Automated rules find clear-cut problems such as missing labels and low contrast. In this course axe has rules for 21 of the 55 WCAG 2.2 A and AA criteria, and a rule rarely covers a whole criterion. Whether an alt text is true, or an order makes sense, needs a person.

**Does passing axe mean the page is accessible?**
No. It means the automated rules found no violations in the current state of the page. In lesson 09, five of ten planted barriers pass the scan, including a button you cannot use with a keyboard.

**Who benefits besides people with permanent disabilities?**
Someone with a broken arm, someone in bright sun, someone holding a baby, older users, and everyone who watches videos without sound. Clear structure also helps search engines and your own tests.

### What accessibility is, and why testers own part of it (00)

**Why is accessibility a tester's job?**
Because it is about whether people can complete a task, and testers check tasks. Designers and developers own their parts too, but testers see the finished flow from start to end.

**What is the fastest accessibility test you can do?**
Unplug the mouse and try the most important journey with the keyboard. It takes minutes and finds blockers no scan reports.

**What kinds of disability do you test for?**
Visual (blind, low vision, colour blind), hearing, motor (keyboard, switch, voice), and cognitive (memory, reading, attention). They can be permanent, temporary or caused by the situation.

**What is assistive technology?**
Tools people use to work with a computer: screen readers, screen magnifiers, switch devices, voice control, braille displays.

**How do you convince a team to care?**
Show it. Let them try to buy something with the keyboard or a screen reader, then name the legal duty and the customers you lose.

### WCAG 2.2 for testers (01)

**What is WCAG?**
The Web Content Accessibility Guidelines from the W3C: testable success criteria under four principles. Most laws and contracts point to it.

**What do the four principles mean?**
Perceivable: people can sense the content. Operable: they can use the controls. Understandable: content and behaviour make sense. Robust: it works with assistive technology.

**What is the difference between A, AA and AAA?**
A is the minimum, AA is the usual target and includes A, AAA is the strictest and not expected for whole sites. WCAG 2.2 AA means 55 criteria: 31 at A and 24 at AA.

**What is new in WCAG 2.2?**
Nine criteria, six of them at A or AA: Focus Not Obscured, Dragging Movements, Target Size, Consistent Help, Redundant Entry and Accessible Authentication. Parsing (4.1.1) was removed.

**Which laws should a tester know?**
In the EU, the European Accessibility Act has applied since 28 June 2025, with EN 301 549 as the technical standard. In the US, the ADA, and Section 508 for federal agencies. For state and local governments, the ADA Title II web rule names WCAG 2.1 AA, with dates in April 2027 and April 2028. Check the current dates, they have moved before.

**How do you turn a success criterion into tests?**
Read what the user must be able to do, then write one case per way to fail. Accessible Authentication becomes: a password manager can fill the form, you can paste, there is no puzzle.

**Should we wait for WCAG 3?**
No. It is still a draft, and WCAG 2 will not disappear when it comes. Work with 2.2 AA.

### The accessibility tree (02)

**What is the accessibility tree?**
A version of the page the browser builds for assistive technology. Each item has a role (button), a name (Add to cart) and states (pressed, expanded).

**Why does a clickable div fail?**
It has no role, so a screen reader reads plain text. It is not in the Tab order. And Enter and Space do nothing. A real button gives you all three for free.

**What is an accessible name and where does it come from?**
What assistive technology calls the element. Roughly in this order: aria-labelledby, aria-label, then the native source such as a label, alt text or the element's own text.

**How does getByRole help accessibility?**
It searches by role and name, as a screen reader does. If getByRole cannot find your button, a screen reader user probably cannot either.

**How do you look at the tree?**
In the Accessibility pane of the browser's developer tools, or as text with Playwright's ariaSnapshot().

### ARIA without the traps (03)

**What is ARIA?**
Attributes that change what the accessibility tree says: roles, names and states. It changes no behaviour. No keyboard support, no focus, nothing on the screen.

**What is the first rule of ARIA?**
If a native HTML element does the job, use it. A button beats a div with role="button".

**Why can ARIA make things worse?**
It overrides the truth. A wrong aria-label replaces the visible text, and aria-hidden on a focusable button makes a silent Tab stop. In the WebAIM Million 2026 study, pages with ARIA had more detected errors on average than pages without. That is a correlation: complex pages use more ARIA.

**What is Label in Name?**
WCAG 2.5.3: the accessible name must contain the visible text. Otherwise someone using voice control says "click Add to cart" and nothing happens.

**When is ARIA the right tool?**
For states and widgets HTML does not have: aria-expanded on a menu button, tabs, live regions for status messages.

### Keyboard testing (04)

**How do you test with a keyboard?**
Tab and Shift+Tab to move, Enter and Space to press, arrow keys inside menus and tabs, Escape to close. Ask: can I reach it, see it, use it, and get out?

**What is a keyboard trap?**
A place where focus goes in and cannot come out. Keeping focus inside an open dialog is fine, as long as Escape or a Close button gets you out.

**What makes a good Tab order?**
It follows the reading order, reaches every control, and skips what is hidden. Avoid positive tabindex values, they jump the queue.

**What is a skip link?**
The first link on the page, visible when focused, that jumps to the main content, so nobody tabs through the menu on every page.

**What is Focus Not Obscured?**
A new criterion in WCAG 2.2: the focused element must not be completely hidden, for example behind a sticky header. Go backwards with Shift+Tab to find it. scroll-padding-top often fixes it.

### Screen reader testing (05)

**Which screen readers do you test with?**
NVDA with Firefox or Chrome on Windows, VoiceOver with Safari on Mac and iPhone, TalkBack on Android. Pick by what your users have. JAWS is common at work and costs money.

**How do screen reader users move around a page?**
Mostly not from top to bottom. They jump by heading, landmark, link or form field. So headings must describe the page and landmarks must exist.

**What do you listen for?**
Does every control say what it is, what it is called and its state? Is anything read twice, or not at all? When something changes, do I hear it?

**What is the difference between browse mode and focus mode?**
In browse mode the keys move through the content (H for the next heading). In focus mode they type into the field. NVDA switches when you enter a form field. A wrong role can break the switch.

**Should testers who can see turn off the screen?**
Try it for one task. It stops you from filling in the gaps with your eyes. But it does not replace feedback from people who use a screen reader every day.

**How do you test on a phone?**
Turn on VoiceOver or TalkBack, swipe right to move and double-tap to press. Check that every control is reachable by swiping, named, and big enough.

### Colour, zoom and motion (06)

**What contrast do you need?**
4.5 to 1 for normal text, 3 to 1 for large text (24 px, or about 19 px bold), and 3 to 1 for icons, borders and focus rings that carry meaning.

**What does "not by colour alone" mean?**
Anything colour tells you must also be there in another way: a word, an icon, an underline. Red for a sale price or an error is fine, if there is also text.

**How do you test zoom?**
Set the browser to 1280 px wide and 400% zoom, or the window to 320 px. Content must fit in one column with no sideways scrolling, except for things like maps and data tables.

**What is text spacing testing?**
Apply larger line, letter and word spacing (WCAG 1.4.12) and check that no text is cut off or overlaps. Fixed heights are the usual cause.

**How do you test reduced motion?**
Turn on "reduce motion" in the system settings, or emulateMedia({ reducedMotion: 'reduce' }) in Playwright, and check that decorative animation stops.

### Forms, errors and login (07)

**What makes an error message accessible?**
It is text, says what is wrong and how to fix it, is connected to the field (aria-describedby, aria-invalid), and the user is told: focus moves to a summary, or it is announced.

**Why is a placeholder not a label?**
It disappears when you type, often has low contrast, and is not reliable as a name. axe accepts it, so check it yourself.

**What is Redundant Entry?**
WCAG 3.3.7: do not ask for the same information twice in one process. Fill it in, or offer "same as delivery address".

**What is Accessible Authentication?**
WCAG 3.3.8: signing in must not depend on a memory or puzzle test without an alternative. Allow password managers and paste. Email links and passkeys are good options.

**Why does autocomplete matter for accessibility?**
It tells the browser what the field is for, so it can fill it in. That helps people with motor or memory problems (WCAG 1.3.5).

### Content and media (08)

**What is a good alt text?**
What the picture tells you in this place, in a few words. Do not start with "image of". For decoration, use an empty alt so it is skipped.

**What is wrong with "Read more"?**
Screen reader users list all links. Five times "Read more" says nothing. Put the topic in the link: "Read the watering guide".

**How should headings be structured?**
One h1 for the page, then h2, h3, with no jumps. Choose the level by structure, not by size. Skipping a level is not a WCAG failure by itself, but it confuses people who navigate by heading.

**What does a data table need?**
Header cells (th) with scope, and a caption or heading. Then a screen reader says "Winter, Every 14 days" and not just "Every 14 days".

**What does a video need?**
Captions for people who cannot hear it, audio description when the picture carries information, and no autoplay with sound. Read automatic captions before you publish them.

### Your first axe scan (09)

**What is axe-core?**
An open source engine with accessibility rules, made by Deque. Many tools use it, including Lighthouse. With Playwright you use @axe-core/playwright.

**What does an axe result contain?**
violations (failed), incomplete (needs review), passes and inapplicable. Each violation has a rule id, impact, help link, WCAG tags and the elements.

**Why set tags?**
To choose the standard. For WCAG 2.2 AA use wcag2a, wcag2aa, wcag21a, wcag21aa and wcag22aa. Without tags you also get best-practice rules, and the target size rule stays off.

**What can axe not see?**
Meaning and behaviour: a wrong alt text, a fake button, a removed focus outline, a message that is not announced, information in colour alone.

**What do you do with what axe misses?**
Write a small check for it (keyboard, focus, live messages), or put it on the list of things to test by hand.

### Scans that scale (10)

**How do you scan a whole site?**
Put the scan in a fixture, keep a list of pages, and make one test per page. Then add states: open dialogs, menus, error messages, logged in and out.

**Why did the page pass but the dialog fail?**
axe only checks what is rendered and visible. Hidden content is skipped. Open it, then scan again.

**How do you start with a site that has hundreds of violations?**
Save today's problems as known issues with a ticket and an end date, and fail only on new ones. Then shrink the list, key journeys first.

**Why not simply disable the rule?**
It hides new problems of the same kind everywhere, for ever. A known issue hides one rule on one element until a date.

**What is "needs review" in axe?**
Things the tool could not decide, such as text over a picture or a video without captions. They are not passes. Somebody has to look.

### Keyboard and focus tests (11)

**How do you test Tab order in Playwright?**
Press Tab in a loop, write down the role and name of each focused element, and compare the list with what you expect.

**How do you check that focus is visible?**
Compare the computed style with and without focus, or compare screenshots. If nothing changes, nobody can see it.

**What should happen to focus when a dialog opens and closes?**
Opening moves it into the dialog, Tab does not reach the page behind it, Escape closes it, and focus returns to the button that opened it. A native dialog with showModal() does most of this for you.

**What if the focused element is removed?**
Move focus to a sensible place, such as the heading or the next item. Otherwise it falls back to the top of the page.

**Are keyboard tests slow or flaky?**
They are fast and stable if you use real key presses and web-first assertions such as toBeFocused(), not fixed waits.

### Names, roles and ARIA snapshots (12)

**What does toMatchAriaSnapshot check?**
That the accessibility tree of a part of the page matches a template: roles, names, levels, states and order. Colours and layout do not matter.

**How is it different from a screenshot test?**
A screenshot breaks when a colour changes and misses a lost heading. An ARIA snapshot does the opposite. They complement each other.

**How do you keep snapshots from breaking all the time?**
Snapshot small parts, use regular expressions for prices and dates, and leave out children you do not care about.

**When do you use toHaveAccessibleName?**
For single controls where the name matters: icon buttons, form fields, repeated buttons such as "Add to cart: Pothos".

**What is the danger of updating snapshots automatically?**
You accept the bug. Read the diff: a missing heading or a changed role is a finding, not noise.

### Dialogs, menus, tabs and live updates (13)

**Where do you find how a widget should behave?**
In the ARIA Authoring Practices Guide from the W3C: keys, roles and states for each pattern. It gives good patterns, it is not a law.

**What do you test on a menu?**
It opens with Enter or the arrow key, arrows move, Escape closes, focus returns, and aria-expanded follows the state.

**What is a live region?**
A part of the page whose changes are read out without moving focus. role="status" is polite and waits, role="alert" interrupts. The region should exist before the text changes.

**How do you test that a toast is announced?**
Check that the text appears inside a live region, and confirm once with a real screen reader. A toast that is only visible passes axe.

**What is special about single page apps?**
Nothing tells a screen reader that the page changed. The app must update the title and move focus, usually to the new h1.

### Display settings in code (14)

**Which user settings can Playwright emulate?**
Reduced motion, forced colours, dark mode and contrast with emulateMedia(), and zoom with a narrow viewport. Text spacing needs a small style sheet.

**Why 320 pixels?**
A 1280 px window at 400% zoom has 320 CSS pixels left. That is the test for Reflow (WCAG 1.4.10).

**What are forced colours?**
A mode where the system replaces your colours, such as Windows contrast themes. Shadows and backgrounds disappear, so a focus ring made with box-shadow is gone. Use outline.

**What is the minimum target size?**
24 by 24 CSS pixels at AA (WCAG 2.5.8), or enough space around it. There are exceptions, for example links in a sentence.

### Automating a screen reader (15)

**Can you automate a screen reader?**
Yes. Guidepup drives real NVDA and VoiceOver from code. A virtual screen reader simulates the output from the page, on any machine.

**What is the limit of a virtual screen reader?**
It follows the specifications, not the behaviour of one product. It is fast and good for regressions. It does not show bugs of a real screen reader and browser together.

**Should every test use a real screen reader?**
No. They are slow, run one at a time and need a real screen. Choose a few key journeys, and use the virtual one for the rest.

**Why not assert exact phrases from NVDA?**
The words differ between products and versions. Check the parts that matter: the name, the role and the state.

### Accessibility in CI (16)

**Where do accessibility checks belong in a pipeline?**
Lint rules in the editor and on commit, axe with the UI tests on every pull request, longer audits and screen reader runs on a schedule, and checks by hand before a release.

**What does eslint-plugin-jsx-a11y find?**
Problems in the source of a component: missing alt, click handlers on a div, empty headings. It cannot see the finished page, such as contrast or a wrong heading order across components.

**axe, Lighthouse or Pa11y?**
Lighthouse uses a part of the axe rules and gives a score. Pa11y runs from the command line with HTML_CodeSniffer or axe. In a Playwright project, axe is the best fit, because it can scan open states. On our test page all three found the same five of ten barriers.

**What does a Lighthouse score of 100 mean?**
That its automated checks passed. Our product page scores 100 with five barriers left on it, and you cannot buy anything with a keyboard.

**How do you make accessibility block a release without stopping the team?**
Block only new problems, keep old ones on a dated list, and make the message readable: which page, which element, what to do.

### Bug reports and audits (17)

**How do you decide severity?**
By what the user cannot do, on which journey. Blocked at checkout is critical, even if the tool says "moderate". A small oddity on a page few people need is low.

**What belongs in an accessibility bug report?**
Who is affected, the steps with keyboard or screen reader, expected and actual result, the WCAG criterion, browser and assistive technology, and a suggested fix if you have one.

**What is a VPAT, and what is an ACR?**
A VPAT is the template. An ACR (Accessibility Conformance Report) is the filled-in document that buyers ask for. Each criterion gets Supports, Partially Supports, Does Not Support or Not Applicable.

**How do you choose pages for an audit?**
Key journeys, one of each page type, shared parts like the header and dialogs, and a few random pages.

**What is an accessibility overlay?**
A script that promises to fix a site automatically. It cannot repair missing meaning or broken keyboard support, and it can get in the way of assistive technology. Fix the source.

### Capstone: audit Grow Shop (18)

**How would you audit a site in one week?**
Day 1: choose pages and journeys, run axe everywhere. Days 2 and 3: keyboard, zoom and forms by hand. Day 4: screen reader on the key journeys. Day 5: write it up, severity first, with quick wins.

**What is the first thing you fix after an audit?**
Blockers on key journeys, then problems in shared components, because one fix repairs many pages.

**Why test the audit with planted barriers?**
To know that each check can fail. Our audit catches 32 of 37 barriers, an axe scan alone catches 7, and we know the five the audit misses.

**How do you keep it accessible after the audit?**
Put each finding into a test, add accessibility to the definition of done, use tested components, and include disabled people in user research.

---

## Useful links

- [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/) and [what is new in 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [axe-core rules](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md)
- [Playwright: accessibility testing](https://playwright.dev/docs/accessibility-testing)
- [Guidepup](https://www.guidepup.dev/) and [NVDA](https://www.nvaccess.org/)
- [The WebAIM Million](https://webaim.org/projects/million/)
