// Generate docs/video-scripts/NN-slug.md: one narration script per lesson.
// Run: npm run docs
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../docs/video-scripts/', import.meta.url);

// [number, slug, title, spec file, [[on screen, narration], ...], interview soundbite]
export const LESSONS = [
  ['00', 'what-is-accessibility', 'What accessibility is, and why testers own part of it', '00-what-is-accessibility.spec.ts', [
    ['The shop, a mouse unplugged', 'Accessibility means people with disabilities can use your product. The quickest test needs no tool: unplug the mouse.'],
    ['Tab, Enter, Order placed', 'With Tab and Enter you can buy a plant, from the product page to order placed. A test does the same walk.'],
    ['?bug=div-button', 'Now one button is a fake: a clickable div. With a mouse nothing has changed.'],
    ['Tab skips it', 'With a keyboard the button does not exist. This customer cannot buy at all.'],
    ['95.9% of home pages', 'This is normal on the web. In 2026, almost ninety six percent of the top million home pages had detectable failures.'],
    ['Tasks, not rules', 'Testers check whether people can finish a task. That is why part of accessibility is yours.'],
  ], 'Accessibility testing asks one question: can people with disabilities finish the task? Start by unplugging the mouse.'],
  ['01', 'wcag-for-testers', 'WCAG 2.2 for testers', '01-wcag-for-testers.spec.ts', [
    ['Perceivable, Operable, Understandable, Robust', 'The guidelines have four principles, and under them the success criteria you can test.'],
    ['A, AA, AAA', 'Level double A is the usual goal. It includes level A, and that makes fifty five criteria.'],
    ['New in 2.2', 'Version two point two added six at these levels, such as target size, redundant entry and accessible sign in.'],
    ['EU and US', 'Laws in Europe and the United States point to these guidelines. Check the dates for your product.'],
    ['One criterion, three cases', 'Turn a criterion into tests. Signing in: a password manager works, you can paste, and there is no puzzle.'],
    ['21 of 55', 'The axe scanner has rules for twenty one of the fifty five. The rest is for you.'],
  ], 'WCAG 2.2 AA is 55 testable criteria. I read what the user must be able to do, and write one case per way to fail.'],
  ['02', 'accessibility-tree', 'The accessibility tree', '02-accessibility-tree.spec.ts', [
    ['Page and tree', 'The browser builds a second version of every page, for screen readers: the accessibility tree.'],
    ['Role, name, state', 'Each item has a role, a name and a state. Button, save Monstera, not pressed.'],
    ['<button>', 'A real button brings all of that, and keyboard support, for free.'],
    ['<div onclick>', 'A clickable div looks the same, and in the tree it is only text.'],
    ['getByRole()', 'Get by role searches the same tree. So a role locator is a small accessibility check.'],
    ['ariaSnapshot()', 'And you can print the tree as text, to see what a screen reader gets.'],
  ], 'Assistive technology reads roles, names and states from the accessibility tree, and getByRole searches the same tree.'],
  ['03', 'aria-without-traps', 'ARIA without the traps', '03-aria-without-traps.spec.ts', [
    ['ARIA changes words, not behaviour', 'ARIA changes what the tree says. It does not change what the page does.'],
    ['aria-label="Item 1"', 'Trap one. A wrong label replaces the text you see. The button says add to cart, the screen reader says item one.'],
    ['role="button"', 'Trap two. A role gives a div the name of a button, but Tab still walks past it.'],
    ['aria-hidden', 'Trap three. Hide a button from screen readers, and Tab stops there in silence.'],
    ['First rule of ARIA', 'So if an HTML element does the job, use it.'],
    ['aria-expanded', 'Good ARIA adds what HTML cannot say, such as whether a menu is open.'],
  ], 'The first rule of ARIA is to use native HTML when it does the job. Wrong ARIA is worse than none.'],
  ['04', 'keyboard-testing', 'Keyboard testing', '04-keyboard-testing.spec.ts', [
    ['Reach, see, use, leave', 'Put the mouse away and ask four questions. Can I reach it, see it, use it, and get out again?'],
    ['Skip to main content', 'The first Tab should offer a way past the menu.'],
    ['?bug=no-focus', 'You must see where you are. Without a focus outline, you are lost.'],
    ['?bug=cart-trap', 'This cart never lets you out. Escape does nothing, and close is not a stop.'],
    ['Shift + Tab', 'Then go backwards. That is when focus slides behind a sticky header.'],
    ['Five minutes', 'Five minutes with a keyboard finds blockers that no scanner reports.'],
  ], 'With the keyboard I check four things: can I reach it, see it, use it and leave it.'],
  ['05', 'screen-reader-testing', 'Screen reader testing', '05-screen-reader-testing.spec.ts', [
    ['NVDA, VoiceOver, TalkBack', 'NVDA is free on Windows. VoiceOver is already on every Mac and iPhone.'],
    ['The good page', 'On the good page you hear: button, add to cart. Sale price, twenty four dollars.'],
    ['The broken page', 'On the broken page you hear a file name, a text field for nothing, and no button at all.'],
    ['H for headings', 'People do not listen from top to bottom. They jump by heading, so headings must tell the story.'],
    ['Landmarks', 'And they jump by landmark: banner, navigation, main.'],
    ['One task, eyes closed', 'Learn five keys, close your eyes, and do one task.'],
  ], 'I listen for name, role and state on every control, and check that headings and landmarks let people jump.'],
  ['06', 'colour-zoom-motion', 'Colour, zoom and motion', '06-colour-zoom-motion.spec.ts', [
    ['4.5 : 1', 'Contrast is a number. Normal text needs four point five to one.'],
    ['Red price', 'The sale price is shown only in red. Without colour, which price do you pay?'],
    ['400% zoom', 'At four hundred percent zoom, everything must fit in one column, with no sideways scrolling.'],
    ['Text spacing', 'Give the text more space, and see if anything is cut off.'],
    ['Reduced motion', 'Some people get ill from moving things. If they ask for less motion, stop the animation.'],
    ['No tool needed', 'All of these take one minute each, by hand.'],
  ], 'I check contrast, meaning without colour, reflow at 400% zoom, text spacing and reduced motion.'],
  ['07', 'forms-errors-login', 'Forms, errors and login', '07-forms-errors-login.spec.ts', [
    ['Place order, empty', 'Send the form empty. Do you learn what went wrong, and where?'],
    ['There are 5 problems', 'The good form moves focus to a summary, and every message links to its field.'],
    ['?bug=silent-errors', 'The bad form shows a red border. A screen reader user hears nothing, and axe finds nothing.'],
    ['Placeholder', 'A placeholder is not a label. It is gone as soon as you type.'],
    ['Same as delivery', 'Do not ask for the same address twice.'],
    ['Paste allowed', 'And let people paste a password. Signing in must not be a memory test.'],
  ], 'An accessible error is text, says how to fix it, is tied to its field, and is announced.'],
  ['08', 'content-and-media', 'Content and media', '08-content-and-media.spec.ts', [
    ['Read more x5', 'Five links say read more. In a list of links, that tells you nothing.'],
    ['IMG_2041.jpg', 'An alt text says what the picture says. A file name does not.'],
    ['h1, h4', 'Headings go down one step at a time.'],
    ['Table headers', 'A table needs header cells. Otherwise every fourteen days, but of what?'],
    ['lang="es"', 'Mark another language, and the screen reader says it properly.'],
    ['Captions', 'And a video needs captions that somebody has read.'],
  ], 'Scripts find suspicious content, such as repeated link text or file names as alt text. A person decides if it is useful.'],
  ['09', 'first-axe-scan', 'Your first axe scan', '09-first-axe-scan.spec.ts', [
    ['AxeBuilder', 'Axe is a free scanner for accessibility rules, and it runs inside your Playwright test.'],
    ['withTags(WCAG_AA)', 'Tags choose the standard you test against.'],
    ['?bug=all', 'We planted ten barriers on one page, and ran the scan.'],
    ['5 of 10', 'Axe finds five: missing alt text, low contrast, no label, a button with no name, no page language.'],
    ['The other five', 'It says nothing about the fake button, the bad alt text, the missing focus, the silent message and the colour.'],
    ['canTabTo()', 'So add a small keyboard check for what axe cannot see.'],
  ], 'axe finds clear rule failures. No violations does not mean accessible, so I add keyboard and manual checks.'],
  ['10', 'scans-that-scale', 'Scans that scale', '10-scans-that-scale.spec.ts', [
    ['shop.expectAccessible()', 'Put the scan in one fixture, and give it a list of pages.'],
    ['Closed cart: pass', 'The page passes. But axe only checks what is on the screen.'],
    ['Open cart: fail', 'Open the cart and scan again. Now it finds a button with no name.'],
    ['Needs review', 'Some results say needs review. That is not a pass. Somebody has to look.'],
    ['known-issues.json', 'Old problems go on a list, with a ticket and an end date.'],
    ['Only new problems', 'So a pull request fails for what it breaks, not for the past.'],
  ], 'I scan every page and every open state, block only new problems, and give each known issue a ticket and an end date.'],
  ['11', 'keyboard-and-focus-tests', 'Keyboard and focus tests', '11-keyboard-and-focus-tests.spec.ts', [
    ['tabOrder(page)', 'Press Tab in a loop, and write down every stop. That is your Tab order, in code.'],
    ['Missing stop', 'With the fake button, one stop is missing, and the test fails.'],
    ['focusProblems()', 'At every stop, compare the element with and without focus. No difference means nobody can see it.'],
    ['Into the cart', 'Open the cart. Focus goes in, and stays in.'],
    ['Escape, back', 'Press Escape. It closes, and focus goes back to the cart button.'],
    ['Three kinds of cart', 'One check, and it catches the trap and the lost focus.'],
  ], 'For dialogs I test that focus moves in, stays in, Escape closes, and focus returns to the opener.'],
  ['12', 'names-roles-aria-snapshots', 'Names, roles and ARIA snapshots', '12-names-roles-aria-snapshots.spec.ts', [
    ['toHaveRole, toHaveAccessibleName', 'For one element, check its role and its name.'],
    ['toMatchAriaSnapshot', 'For a whole card, compare the accessibility tree with a snapshot.'],
    ['?bug=dropped-heading', 'A redesign turns the product names into plain text. It looks exactly the same.'],
    ['Snapshot fails', 'The snapshot fails, because six headings are gone. The axe scan stays green.'],
    ['/\\$\\d+/', 'Use patterns for prices, and keep snapshots small.'],
    ['Read the diff', 'And never update a snapshot without reading the difference.'],
  ], 'ARIA snapshots test structure and names, so they survive restyling and catch a lost heading.'],
  ['13', 'dialogs-menus-live-updates', 'Dialogs, menus, tabs and live updates', '13-dialogs-menus-live-updates.spec.ts', [
    ['Arrow keys, Escape', 'Every widget has its keys. In a menu, arrows move and Escape closes.'],
    ['selected', 'Tabs must say which one is selected. A colour is not enough.'],
    ['1 suggestion', 'A search box says how many suggestions there are.'],
    ['Added to cart', 'Added to cart appears on the screen. But did anybody hear it?'],
    ['role="status"', 'A live region reads the change out loud. Without it, silence.'],
    ['New title, new focus', 'And when the page changes without loading, update the title and move focus to the heading.'],
  ], 'For each widget I test its keys and states, and that every change without a page load is announced.'],
  ['14', 'display-settings', 'Display settings in code', '14-display-settings.spec.ts', [
    ['320 px', 'Four hundred percent zoom is a screen three hundred and twenty pixels wide. Playwright can do that.'],
    ['One loop, every page', 'One loop runs the same four checks on every page.'],
    ['18 x 18', 'Buttons need twenty four pixels. These have eighteen.'],
    ['reducedMotion', 'Ask for reduced motion, and count the animations still running.'],
    ['forcedColors', 'In forced colours, a focus ring made of shadow disappears. An outline stays.'],
    ['Settings are users', 'Every setting is a group of real users.'],
  ], 'Playwright can emulate zoom, reduced motion and forced colours, so display settings become a loop over pages.'],
  ['15', 'automating-a-screen-reader', 'Automating a screen reader', '15-automating-a-screen-reader.spec.ts', [
    ['readAloud(page)', 'A virtual screen reader runs inside the page, and gives you the words as text.'],
    ['group, Contact', 'So you can check the exact words of the checkout form.'],
    ['invalid', 'After a mistake, the field says what is wrong, and that it is invalid.'],
    ['?bug=silent-errors', 'With silent errors, the words are the same as before.'],
    ['Guidepup', 'With Guidepup you can also drive the real NVDA and VoiceOver.'],
    ['Many fast, few real', 'Use the virtual one on every pull request, and the real one for a few journeys.'],
  ], 'A virtual screen reader gives fast regression tests. Real NVDA and VoiceOver runs cover a few key journeys.'],
  ['16', 'accessibility-in-ci', 'Accessibility in CI', '16-accessibility-in-ci.spec.ts', [
    ['Net 1: lint', 'Three nets. First, a linter reads the code before a browser is even open.'],
    ['Net 2: axe', 'Second, axe on every pull request, and only new problems block it.'],
    ['Net 3: the list', 'Third, the list of known issues is checked too. It may only get shorter.'],
    ['axe, Lighthouse, Pa11y', 'We ran three tools on the same broken page. Each found the same five barriers.'],
    ['Score: 100', 'Then we left only the other five. Lighthouse gave the page one hundred points.'],
    ['Not a certificate', 'And you still cannot buy anything with a keyboard. A score is not a certificate.'],
  ], 'Lint in the editor, axe on pull requests, block only new issues, and never read a score of 100 as accessible.'],
  ['17', 'bug-reports-and-audits', 'Bug reports and audits', '17-bug-reports-and-audits.spec.ts', [
    ['button-name, serious', 'A bug report that quotes a rule gets ignored.'],
    ['You cannot add to cart', 'Say what a customer cannot do, and who is affected.'],
    ['severity()', 'Severity is effect and journey. Blocked while buying is critical.'],
    ['samplePages()', 'For an audit, take the key pages, and a random few.'],
    ['VPAT, ACR', 'Buyers ask for a conformance report, with one answer per criterion.'],
    ['Not evaluated', 'And if nobody tested it, write not evaluated. Never write supports.'],
  ], 'Accessibility severity is what the user cannot do on which journey, not the impact label of a tool.'],
  ['18', 'capstone-audit', 'Capstone: audit Grow Shop', '18-capstone-audit.spec.ts', [
    ['audit(page, path)', 'Everything together: one audit, with every check from this course.'],
    ['Healthy shop: 0', 'On the healthy shop it finds nothing.'],
    ['37 barriers', 'Then we switch on thirty seven barriers, one by one.'],
    ['32 caught', 'The audit catches thirty two. Axe alone catches seven.'],
    ['5 for a person', 'Five need a person, such as the puzzle at sign in, or the price in red.'],
    ['audit-report.md', 'The report lists the findings, and what is still for you to check.'],
  ], 'A good audit combines a scanner, scripted behaviour checks and a list of what only a person can judge.'],
];

mkdirSync(OUT, { recursive: true });
for (const [num, slug, title, file, beats, soundbite] of LESSONS) {
  const intro = [`Title card: **${title}** (series intro: Accessibility Testing, lesson ${num} highlighted)`, `${title}. Lesson ${Number(num)} of Accessibility Testing.`];
  const outro = ['Closing card', `The code is in the repo linked in the description. Try it yourself: npx playwright test tests/lessons/${file}`];
  const rows = [intro, ...beats, ['Text overlay: **Interview tip**', soundbite], outro];
  const t = (i) => `${Math.floor((i * 12) / 60)}:${String((i * 12) % 60).padStart(2, '0')}`;
  const md = `# ${title}: explainer video script

**Length:** about ${rows.length * 12} seconds
**Code:** \`tests/lessons/${file}\`
**Format:** editor + terminal + browser, with voice-over

| Time | On screen | Narration |
|------|-----------|-----------|
${rows.map(([screen, say], i) => `| ${t(i)} | ${screen.replaceAll('|', '\\|')} | ${say} |`).join('\n')}

## Interview soundbite

> ${soundbite}
`;
  writeFileSync(new URL(`${num}-${slug}.md`, OUT), md);
}
console.log(`wrote ${LESSONS.length} scripts`);
