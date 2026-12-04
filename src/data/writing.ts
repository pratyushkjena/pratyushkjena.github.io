/**
 * Writing that lives elsewhere (shown first in the writing list), and the line shown
 * while no post is published. Posts are Markdown files in src/content/writing/.
 * Read through src/lib/content.ts.
 */

export interface WritingLink {
  date: string;
  title: string;
  url: string;
  /** Text inside {{ }} stays on one line. */
  description: string;
}

export const writingLinks: WritingLink[] = [
  {
    date: '2026',
    title: 'Cognita-Mini technical report',
    url: 'https://github.com/pratyushkjena/Cognita-Mini-SLM/blob/main/docs/REPORT.md',
    description: 'The report covers the corpus, the tokenizer, training and evaluation. {{It also}} records what went wrong.',
  },
];

/** Shown after the list until a post is published. */
export const writingEmpty = 'Essays and notes will collect here.';
