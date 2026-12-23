// From a finding to something people act on: severity, a bug report, and a conformance report.
import { readFileSync } from 'node:fs';

export interface Problem {
  title: string;
  page: string;
  /** WCAG success criterion, such as "2.1.1" */
  wcag: string;
  /** What the user cannot do. "blocked": the task fails. "hard": they get there with effort. "annoying": small cost. */
  effect: 'blocked' | 'hard' | 'annoying';
  /** Is it on a journey people came for, such as buying or signing in? */
  keyJourney: boolean;
  who: string;
  steps: string[];
  expected: string;
  actual: string;
}
export type Severity = 'critical' | 'high' | 'medium' | 'low';

/** Severity comes from the user, not from the tool: what can they not do, and does it matter? */
export function severity({ effect, keyJourney }: Pick<Problem, 'effect' | 'keyJourney'>): Severity {
  if (effect === 'blocked') return keyJourney ? 'critical' : 'high';
  if (effect === 'hard') return keyJourney ? 'high' : 'medium';
  return keyJourney ? 'medium' : 'low';
}

const criteria: { id: string; name: string; level: string }[] = JSON.parse(readFileSync(new URL('../data/wcag22.json', import.meta.url), 'utf8'));

export function bugReport(p: Problem): string {
  const c = criteria.find((x) => x.id === p.wcag);
  if (!c) throw new Error(`${p.wcag} is not a WCAG 2.2 A or AA criterion`);
  return `# [${severity(p)}] ${p.title}

**Who is affected:** ${p.who}
**Page:** ${p.page}
**WCAG:** ${c.id} ${c.name} (level ${c.level})

## Steps
${p.steps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

**Expected:** ${p.expected}
**Actual:** ${p.actual}
`;
}

export type Answer = 'Supports' | 'Partially supports' | 'Does not support' | 'Not evaluated';

/** One row per criterion, in the words a VPAT uses. A criterion nobody tested says "Not evaluated", never "Supports". */
export function conformanceReport(tested: string[], problems: Pick<Problem, 'wcag' | 'title' | 'effect'>[]): { id: string; name: string; level: string; answer: Answer; remarks: string }[] {
  return criteria.map((c) => {
    const mine = problems.filter((p) => p.wcag === c.id);
    const answer: Answer = mine.some((p) => p.effect === 'blocked') ? 'Does not support' : mine.length ? 'Partially supports' : tested.includes(c.id) ? 'Supports' : 'Not evaluated';
    return { ...c, answer, remarks: mine.map((p) => p.title).join('; ') };
  });
}

/** Which pages to audit: the key ones, plus a random few so you also see what nobody thinks about. */
export function samplePages(key: string[], all: string[], extra: number, random = Math.random): string[] {
  const rest = all.filter((path) => !key.includes(path));
  const picked: string[] = [];
  while (picked.length < extra && rest.length) picked.push(...rest.splice(Math.floor(random() * rest.length), 1));
  return [...key, ...picked];
}
