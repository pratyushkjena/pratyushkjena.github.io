import { defineCollection, z, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { chartIds } from './data/charts';

/** A figure or photo. `after` places it on the detail page: "tldr" for the lead figure, or a section name. */
const figure = ({ image }: SchemaContext) =>
  z.object({
    src: image(),
    /** Dark-theme variant, swapped with the theme. */
    srcDark: image().optional(),
    /** Variant for screens up to 600px wide. It must show the same panels, only rearranged. */
    srcNarrow: image().optional(),
    alt: z.string().min(1),
    caption: z.string().min(1),
    /** Required for figures that are not the owner's own. */
    credit: z
      .object({ text: z.string(), license: z.string(), url: z.string().url() })
      .optional(),
    /** Where the figure sits on the detail page: "tldr" for the summary, or a section name. Leave it out for a list picture only. */
    after: z.string().optional(),
    /** Use this figure as the entry's picture in the project lists (shown without its caption). */
    thumbnail: z.boolean().default(false),
    /** A photograph fills its plate; a diagram sits on the mat. */
    kind: z.enum(['figure', 'photo']).default('figure'),
    /** Show at a narrower width on the detail page (for tall figures). */
    narrow: z.boolean().default(false),
  });

/** A drawn chart (inline SVG) from src/data/charts.ts, placed like a figure. */
const chart = z.object({
  id: z.enum(chartIds),
  /** Where the chart sits on the detail page: "tldr" or a section name. */
  after: z.string(),
  /** The accessible name: what the chart shows and what it says. */
  alt: z.string().min(1),
  caption: z.string().min(1),
  /** Show a small version (marks only) as the entry's picture in the project lists. */
  thumbnail: z.boolean().default(false),
});

const link = z.object({ label: z.string(), url: z.string().url() });
const number = z.object({ value: z.string(), label: z.string() });

const common = {
  title: z.string(),
  shortTitle: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  links: z.array(link).default([]),
  tldr: z.string(),
  order: z.number(),
  /** Drafts never build. */
  draft: z.boolean().default(false),
  /** Must be true for the entry to appear anywhere on the site. */
  publicApproved: z.boolean(),
  /** Typographic number block, shown on the detail page after the section named in `numbersAfter`. */
  numbers: z.array(number).default([]),
  numbersAfter: z.string().optional(),
  /** Phrases that must not break across lines (in titles, awards and number labels). */
  nowrap: z.array(z.string()).default([]),
  charts: z.array(chart).default([]),
};

const research = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/research' }),
  schema: (ctx) =>
    z.object({
      ...common,
      authors: z
        .array(
          z.object({
            name: z.string(),
            isOwner: z.boolean().default(false),
            equalContribution: z.boolean().default(false),
          }),
        )
        .min(1),
      /** Short venue, for example "ICDAR 2026". */
      venue: z.string(),
      /** Full venue name, used in metadata. */
      venueName: z.string(),
      /** How the paper was presented, for example "Poster". Shown after the venue. */
      presentation: z.string().optional(),
      year: z.number().int(),
      /** One or more roles, for example ["Equal contribution", "Corresponding author"]. */
      role: z.array(z.string()).min(1),
      award: z.string().optional(),
      /** The theme heading this paper sits under on the About page. */
      theme: z.string(),
      /** The paragraph for the About page. */
      about: z.string(),
      /** The owner's own account of his part in the paper: a "My contribution" section on the paper page, linked from the paper rows. */
      contribution: z.string().optional(),
      /** A quiet line after the links when the figures live elsewhere. */
      figuresNote: z.object({ text: z.string(), url: z.string().url() }).optional(),
      figures: z.array(figure(ctx)).default([]),
    }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: (ctx) =>
    z.object({
      ...common,
      /** For example "Independent project" or "Course project". */
      kind: z.string(),
      /** A short state after the kind, for example "Invite only". */
      status: z.string().optional(),
      /** The group on the projects page; the groups and their order are in src/config/site.ts. */
      group: z.enum(['research-engineering', 'side-projects']),
      course: z.string().optional(),
      /** Leave it out when the project has no single year. */
      year: z.number().int().optional(),
      /** Shown in the homepage project list. The projects page lists every project. */
      onHome: z.boolean().default(true),
      /** Other people who did the work with the owner. */
      collaborators: z.array(z.string()).default([]),
      /** One quiet sentence under the meta line, for example where the project began. */
      note: z.string().optional(),
      figures: z.array(figure(ctx)).default([]),
    }),
});

/** Posts. A post is built only when `publicApproved` is true and `draft` is false. */
const writing = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    /** One or two sentences for the list, the feed and the page description. */
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    /** Drafts never build. `npm run dev` shows them, marked as drafts. */
    draft: z.boolean().default(false),
    /** Must be true for the post to appear anywhere on the site. */
    publicApproved: z.boolean(),
  }),
});

export const collections = { research, projects, writing };
