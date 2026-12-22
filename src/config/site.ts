/**
 * Site-wide settings and the short interface texts that appear in more than one place.
 * Components read names, links, labels and descriptions from here, never from their own markup.
 */

export type GroupKey = 'research' | 'projects' | 'writing';
export type NavKey = GroupKey | 'about';

export interface NavItem {
  key: NavKey;
  label: string;
  href: string;
}

export interface ProfileLink {
  label: string;
  url: string;
}

/** A listed group of things: its index page, its homepage section and its words. */
export interface Group {
  title: string;
  href: string;
  /** The link from the homepage section to the index page. */
  all: string;
  /** Singular and plural noun for the count line, for example "3 papers, 2025 to 2026". */
  noun: [string, string];
  /** Meta description of the index page. */
  description: string;
  /** "Previous paper", "Next project" on detail pages. */
  item: string;
  /** Names the previous/next navigation on detail pages for screen readers. */
  more: string;
}

/** The groups on the projects page, in order. Each project names its group in the `group` field. */
export const projectGroups = [
  { key: 'research-engineering', title: 'Research engineering' },
  { key: 'side-projects', title: 'Side projects' },
] as const;
export type ProjectGroupKey = (typeof projectGroups)[number]['key'];

export const site = {
  name: 'Pratyush Jena',
  /** The other written form of the name (structured data and llms.txt). */
  alternateName: 'Pratyush Kumar Jena',
  /** Short form of the name, for the header on very narrow screens. */
  initials: 'PJ',
  url: 'https://pratyushkjena.github.io',
  /** Shown under the name on the homepage. Text inside {{ }} stays on one line. */
  roleLine: 'Dual-degree student, B.Tech and MS by Research in Computer Science. {{IIIT Hyderabad.}}',
  /** The homepage statement: one sentence per line; a sentence that wraps is balanced. Text inside {{ }} stays on one line. */
  statement: [
    'I am interested in {{computer vision}} {{and machine learning.}}',
    'I particularly enjoy understanding why {{models fail.}}',
  ],
  description:
    'Pratyush Jena works on computer vision and machine learning. His work covers visual text understanding and efficient inference in vision and language models.',
  affiliation: 'IIIT Hyderabad',
  email: 'pratyush.jena@research.iiit.ac.in',
  scholar: 'https://scholar.google.com/citations?user=sH0azzIAAAAJ',
  github: 'https://github.com/pratyushkjena',
  orcid: 'https://orcid.org/0009-0009-7681-7977',
  /**
   * LinkedIn profile URL. Leave it undefined until the address is confirmed.
   * When it is set, the link appears after GitHub in the hero and in the footer.
   */
  linkedin: 'https://www.linkedin.com/in/pratyush-jena-13b075170' as string | undefined,
  /**
   * Resume, a link to a document kept outside this repository. Leave it undefined to hide the link everywhere.
   * When it is set, the link comes first in the hero, in the footer and in /llms.txt.
   * It is a document, not a profile, so it is not in the structured data (`sameAs` in src/lib/seo.ts).
   */
  resume: 'https://drive.google.com/file/d/1iRBsCchpSqw8shGXT1W0_rc9A0kPLYf8/view?usp=sharing' as string | undefined,
  portraitAlt: 'Pratyush Jena at a viewpoint above a lake, in a black CVIT hoodie.',
} as const;

export const groups: Record<GroupKey, Group> = {
  research: {
    title: 'Research',
    href: '/research/',
    all: 'All research',
    noun: ['paper', 'papers'],
    description:
      'Papers by Pratyush Jena on text in difficult images: binarization and character segmentation of stone inscriptions, and a benchmark for Indian document understanding.',
    item: 'paper',
    more: 'More research',
  },
  projects: {
    title: 'Projects',
    href: '/projects/',
    all: 'All projects',
    noun: ['project', 'projects'],
    description:
      'Projects by Pratyush Jena: a small language model trained from scratch, a studio for paper-explainer videos, a visual odometry comparison and register tokens for an object detector.',
    item: 'project',
    more: 'More projects',
  },
  writing: {
    title: 'Writing',
    href: '/writing/',
    all: 'All writing',
    noun: ['post', 'posts'],
    description: 'Writing by Pratyush Jena: essays, notes and reports. The first item is the Cognita-Mini technical report.',
    item: 'post',
    more: 'More writing',
  },
};

export const nav: NavItem[] = [
  { key: 'research', label: groups.research.title, href: groups.research.href },
  { key: 'projects', label: groups.projects.title, href: groups.projects.href },
  { key: 'writing', label: groups.writing.title, href: groups.writing.href },
  { key: 'about', label: 'About', href: '/about/' },
];

/** Interface words. */
export const labels = {
  skip: 'Skip to content',
  primaryNav: 'Primary',
  breadcrumb: 'Breadcrumb',
  /** The theme button names the theme it switches to: "Switch to Dark theme". */
  themeTo: { light: 'Light', dark: 'Dark' },
  themeSwitch: { before: 'Switch to ', after: ' theme' },
  readMore: 'Read more',
  moreAboutMe: 'More about me',
  onThisPage: 'On this page',
  summary: 'Summary',
  /** The section on a paper page with the owner's part in the paper, its id, and the link to it. */
  contribution: 'My contribution',
  contributionId: 'contribution',
  previous: 'Previous',
  next: 'Next',
  recent: 'Recent',
  atAGlance: 'At a glance',
  profiles: 'Profiles and contact',
  equalContribution: 'Equal contribution.',
  notFoundTitle: 'Page not found',
  notFound: 'This page does not exist.',
  goHome: 'Go to the homepage',
  draft: 'Draft',
  rss: 'RSS feed',
  llms: 'llms.txt',
  siteFiles: 'Feeds and summaries',
  copySummary: 'Copy summary',
  copied: 'Copied',
  copyFailed: 'Copy failed. Open llms.txt instead.',
  /** The disclosure under a chart that shows its values as a table; the first table column. */
  chartValues: 'Show the values as a table',
  chartGroup: 'Group',
  chartRow: 'Model',
  /** Screen-reader names built from an entry's short title. */
  linksFor: (name: string) => `Links for ${name}`,
  readMoreAbout: (name: string) => `about ${name}`,
  contributionTo: (name: string) => `to ${name}`,
  inNumbers: (name: string) => `${name} in numbers`,
} as const;

/** Files at the site root that are not pages. */
export const files = {
  rss: '/rss.xml',
  llms: '/llms.txt',
} as const;

/** Profile and contact links, in display order. */
export function profileLinks(): ProfileLink[] {
  const links: ProfileLink[] = [];
  if (site.resume) links.push({ label: 'Resume', url: site.resume });
  links.push({ label: 'Google Scholar', url: site.scholar }, { label: 'GitHub', url: site.github });
  if (site.linkedin) links.push({ label: 'LinkedIn', url: site.linkedin });
  links.push({ label: 'ORCID', url: site.orcid }, { label: 'Email', url: `mailto:${site.email}` });
  return links;
}

/** Page title in the form "Page · Pratyush Jena". */
export function pageTitle(page?: string): string {
  return page ? `${page} · ${site.name}` : site.name;
}
