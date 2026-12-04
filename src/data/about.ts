/**
 * About-page copy. The paper paragraphs come from the research entries (field `about`).
 * Text inside {{ }} stays on one line.
 */

export const title = 'About';

export const description =
  'Pratyush Jena is a fifth-year dual-degree student at IIIT Hyderabad. He works on multimodal machine learning. His work has two themes, text in difficult images and efficiency.';

/** Section headings, in page order. */
export const sectionTitles = {
  background: 'Background',
  research: 'Research',
  beyond: 'Beyond research',
} as const;

export const background =
  'I am a fifth-year dual-degree student at IIIT Hyderabad. I study for a B.Tech and an MS by Research in Computer Science. Since 2024 I do research at the Center for Visual Information Technology (CVIT) with {{Ravi Kiran Sarvadevabhatla.}} Since January 2026 I am also a research intern at BharatGen. I plan to pursue a PhD. I want to hear from groups that work on efficient vision and language models.';

export const researchIntro =
  'I work on multimodal machine learning. Hard problems that involve vision interest me most. My work has two themes. The first theme is text in difficult images. The second theme is efficiency.';

/** The first theme lists the papers whose `theme` matches this heading. */
export const paperTheme = 'Text in difficult images';

/** The quiet block after Background that offers the plain-text summary (/llms.txt). */
export const summaryFile = {
  text: 'A plain-text summary of this site for language models.',
};

export const efficiency = {
  heading: 'Efficiency',
  current:
    'My current work is on efficiency. One work makes OCR with vision-language models fast. It is under review. A second work makes text generation in large language models faster. It is in preparation.',
  /** The project name in this sentence links to its page. */
  smallModels: {
    before: 'I also build small models from scratch.',
    project: 'cognita-mini',
    after: 'is a 167M-parameter language model for English, Odia and Dogri.',
  },
};

export const beyond =
  'In April 2026 I attended YC Startup School India in Bengaluru. Outside the lab I read about mathematics and the philosophy of science. I also study how scientific progress happens and how companies are built. I like to understand hard ideas from first principles.';
