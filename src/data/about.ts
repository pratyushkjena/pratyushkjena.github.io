/**
 * About-page copy. The paper paragraphs come from the research entries (field `about`).
 * Text inside {{ }} stays on one line. [label](address) makes a link (see src/lib/typeset.ts).
 */

export const title = 'About';

export const description =
  'Pratyush Jena is a fifth-year dual-degree student at IIIT Hyderabad. He works on computer vision and machine learning. His work covers visual text understanding and efficient inference.';

/** Section headings, in page order. */
export const sectionTitles = {
  background: 'Background',
  research: 'Research',
  beyond: 'Beyond research',
} as const;

export const background =
  'I am a fifth-year dual-degree student at IIIT Hyderabad. I study for a B.Tech and an MS by Research in Computer Science. I have done research at the Center for Visual Information Technology (CVIT) with {{[Ravi Kiran Sarvadevabhatla](https://ravika.github.io/)}} since 2024. I have also been a research intern at [BharatGen](https://bharatgen.com/) since January 2026. I am looking for a PhD position that starts after I graduate in 2027. Vision-language models are the setting I know best, but I care more about the question than the domain.';

/** The owner's research statement, before the theme subheads: the question, then how each work is a case of it. */
export const researchIntro = [
  'I am interested in computer vision and machine learning. I particularly enjoy understanding why models fail. I often find that studying where a model fails gives me more insight into its workings than studying where it performs well.',
  'The question behind most of my work is how much computation a problem actually needs. A large general model often fails, or wastes effort, where the problem has structure that the model does not use. In each work I look for that structure and build it into a smaller or simpler model.',
  'So far I have studied this on text in images. In [stone inscriptions](/research/inscription-binarization/), the structure is the size of the characters: fixed-size patches fail, and patches sized from the character height raise the F-measure by 6.4 points with the same network. In [EpiSAM](/research/episam/), it is the neighbouring characters: predicting a character together with its left and right neighbours resolves ambiguous boundaries, and gains 6.5 IoU points over vanilla SAM-H. [Patram-Bench](/research/patram-bench/) is the other side of the question. It measures where 29 vision-language models fall short on Indian documents, and it shows that multilingual models are still anchored to English. In [Cognita-Mini](/projects/cognita-mini/), the structure is the script: on Odia text the stock Qwen3 tokenizer needs 8.6× as many tokens as a tokenizer trained for it.',
  'My current work, under Efficiency below, asks the same question about inference in vision and language models. I also follow work on visual representation learning, world models and discrete diffusion.',
] as const;

/** The first theme lists the papers whose `theme` matches this heading. */
export const paperTheme = 'Text in difficult images';

/** The quiet block at the end of the page that offers the plain-text summary (/llms.txt). */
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
    after: 'is a 167M-parameter language model for English and Odia, with a small share of Dogri.',
  },
};

export const beyond =
  'In April 2026 I attended YC Startup School India in Bengaluru. Outside the lab I read about mathematics and the philosophy of science. I also study how scientific progress happens and how companies are built. I like to understand hard ideas from first principles.';
