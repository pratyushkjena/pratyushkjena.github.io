/**
 * Homepage copy that is not part of a paper or project entry.
 * Text inside {{ }} stays on one line. Text inside [[ ]] stays on one line
 * on phones narrower than 400px only. [label](address) makes a link (see src/lib/typeset.ts).
 */

/** The paragraphs under the statement: the question, the evidence from the papers, the position. */
export const intro = [
  'The question I keep returning to is how much computation a problem actually needs. Where does a large general model fail or waste effort, and what structure of the problem can a smaller model use instead?',
  'So far I have studied this on text in images. On [eroded stone inscriptions](/research/inscription-binarization/), setting the patch size from the character height raised the {{F-measure}} of binarization by 6.4 points with the same network. In [EpiSAM](/research/episam/), predicting each character together with its neighbours gained 6.5 IoU points over vanilla {{SAM-H.}} In [Patram-Bench](/research/patram-bench/), we evaluated 29 vision-language models on Indian documents and found that multilingual models are still anchored to English. My current work is on efficient inference in vision and language models.',
  'I am a fifth-year student at IIIT Hyderabad. I do research at the Center for Visual [[Information Technology (CVIT)]] with {{[Ravi Kiran Sarvadevabhatla](https://ravika.github.io/).}} I have also been a research intern at [BharatGen](https://bharatgen.com/) since January 2026.',
] as const;

/**
 * The paragraph under the introduction that says what the owner is looking for.
 * It is off: an empty string shows nothing. To show it again, delete the line with the empty string and uncomment the two lines under it.
 */
export const availability = '';
// export const availability =
//   'I am looking for a PhD position that starts after I graduate in 2027. Vision-language models are the setting I know best, but I care more about the question than the domain.';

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
  {
    label: 'Recognition',
    lines: ['{{Runner-up,}} Best Oral Paper Award, {{ICVGIP 2025.}}', 'All India Rank 51, {{UGEE 2022.}}'],
  },
  {
    label: 'Interests',
    inline: true,
    lines: [
      'Computer vision.',
      'Vision-language models.',
      'Visual text understanding.',
      'Efficient inference.',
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
