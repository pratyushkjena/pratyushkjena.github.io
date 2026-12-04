/**
 * Work in progress, shown at theme level only: no title, method name, number,
 * figure, venue, co-author or link. These entries have no page of their own,
 * so they never reach the sitemap or the structured data.
 * Read through src/lib/content.ts.
 */

export interface CurrentWorkEntry {
  /** Where venue and year sit for a published paper. */
  label: string;
  /** Plain text, not a link. */
  title: string;
  text: string;
}

export const currentWork = {
  heading: 'Current work',
  /** The anchor on the research page. */
  id: 'current-work',
  /** The quiet line after the papers on the homepage, and its link text. */
  teaser: 'Two more works are in progress. One is under review.',
  link: 'Current work',
  entries: [
    {
      label: 'Under review · 2026',
      title: 'Efficient OCR with vision-language models',
      text: 'Vision-language models read the text in an image accurately but slowly. This work makes the reading fast. The title and the results stay private until the review ends.',
    },
    {
      label: 'In preparation',
      title: 'Faster text generation for large language models',
      text: 'This project makes text generation in large language models faster. It uses speculative decoding. It is not submitted yet.',
    },
  ] satisfies CurrentWorkEntry[],
} as const;
