/**
 * Homepage copy that is not part of a paper or project entry.
 * Text inside {{ }} stays on one line. Text inside [[ ]] stays on one line
 * on phones narrower than 400px only (see src/lib/typeset.ts).
 */

/** The two paragraphs under the statement. */
export const intro = [
  'I often find that studying where a model fails gives me more insight into its workings than studying where it performs well. A question that interests me is how much computation is actually necessary to solve a given problem. Can we make reasonable assumptions about the structure of the problem and design architectures that exploit them?',
  'I am a fifth-year student at IIIT Hyderabad. I do research at the Center for Visual [[Information Technology (CVIT)]] with {{Ravi Kiran Sarvadevabhatla.}} Since January 2026 I am also a research intern at BharatGen. Much of my work so far has been on visual text understanding. More recently, I have been working on efficient inference in vision and language models.',
] as const;

export const availability =
  'I plan to pursue a PhD. I want to hear from groups that work on efficient vision and language models.';

export interface GlanceItem {
  label: string;
  /** Each entry is one line, unless the item is `inline`. */
  lines: string[];
  /** Run the lines together as one wrapped paragraph (for the interests). */
  inline?: boolean;
}

export const glance: GlanceItem[] = [
  {
    label: 'Now',
    lines: ['Researcher at CVIT, {{IIIT Hyderabad,}} since 2024.', 'Research intern at BharatGen, since 2026.'],
  },
  {
    label: 'Education',
    lines: ['B.Tech and MS by Research in {{Computer Science,}} {{IIIT Hyderabad,}} {{2022 to 2027.}}'],
  },
  { label: 'Recognition', lines: ['{{Runner-up,}} Best Oral Paper Award, {{ICVGIP 2025.}}'] },
  {
    label: 'Interests',
    inline: true,
    lines: [
      'Computer vision.',
      'Visual text understanding.',
      'Efficient inference.',
      'Visual representation learning.',
      'World models.',
      'Discrete diffusion.',
    ],
  },
];

/** The note beside the homepage Projects heading. */
export const projectsNote = 'Things I built';

export interface RecentItem {
  date: string;
  text: string;
  /** Shown after the text in the accent colour. */
  award?: string;
}

export const recent: RecentItem[] = [
  { date: 'Oct 2026', text: 'Released Cognita-Mini with weights, tokenizer {{and technical report.}}' },
  { date: 'Aug 2026', text: 'EpiSAM and Patram-Bench published at ICDAR 2026.' },
  { date: 'Apr 2026', text: 'Attended YC Startup School India, Bengaluru.' },
  { date: 'Jan 2026', text: 'Joined BharatGen as a research intern.' },
  {
    date: 'Dec 2025',
    text: 'Presented the binarization paper at {{ICVGIP 2025,}} {{IIT Mandi.}}',
    award: '{{Runner-up,}} Best Oral Paper Award.',
  },
  { date: 'Jun 2024', text: 'Joined CVIT as an undergraduate researcher.' },
  { date: '2022', text: 'Started at IIIT Hyderabad.' },
];
