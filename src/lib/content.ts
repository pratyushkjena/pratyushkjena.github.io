/**
 * The only way pages and components read content: the paper, project and writing
 * collections, the external writing items, the current-work entries and the chart data.
 * An entry is public when `publicApproved` is true and `draft` is not true.
 * Everything else never reaches a page, a list, the sitemap, the feed or metadata.
 * The one exception: `npm run dev` also shows writing drafts, marked as drafts, so that a
 * post can be read before it is published. A build never contains them.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { groups, labels, projectGroups, type GroupKey, type ProjectGroupKey } from '../config/site';
import { writingLinks, writingEmpty } from '../data/writing';
import { currentWork } from '../data/current-work';
import { charts } from '../data/charts';
import type { DotPlotData } from './charts';

export type Paper = CollectionEntry<'research'>;
export type Project = CollectionEntry<'projects'>;
export type Post = CollectionEntry<'writing'>;
export type Entry = Paper | Project;
export type Figure = Paper['data']['figures'][number];

function isPublic(entry: { data: { draft: boolean; publicApproved: boolean } }): boolean {
  return entry.data.publicApproved === true && entry.data.draft !== true;
}

function byOrder(a: Entry, b: Entry): number {
  return a.data.order - b.data.order;
}

export async function getPapers(): Promise<Paper[]> {
  return (await getCollection('research', isPublic)).sort(byOrder);
}

export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects', isPublic)).sort(byOrder);
}

/** The projects in the homepage list (`onHome`), in `order`. */
export async function getHomeProjects(): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.data.onHome);
}

/** Projects in the order of the projects page: by group, then by `order`. */
export async function getProjectGroups(): Promise<{ key: ProjectGroupKey; title: string; projects: Project[] }[]> {
  const all = await getProjects();
  return projectGroups
    .map((g) => ({ key: g.key, title: g.title, projects: all.filter((p) => p.data.group === g.key) }))
    .filter((g) => g.projects.length > 0);
}

/** Posts, newest first. In `npm run dev` drafts are included (marked); a build has public posts only. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('writing', (e) => (import.meta.env.DEV ? true : isPublic(e)));
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function postUrl(post: Post): string {
  return `/writing/${post.id}/`;
}

/** "5 Dec 2026" */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** One line in the writing list: an external report or a post on this site. */
export interface WritingItem {
  date: string;
  title: string;
  url: string;
  description: string;
  draft: boolean;
}

/**
 * The writing list: external items first, then posts, newest first.
 * `empty` is the line shown while no post is published.
 */
export async function getWriting(): Promise<{ items: WritingItem[]; empty: string | undefined; posts: Post[] }> {
  const posts = await getPosts();
  const items: WritingItem[] = [
    ...writingLinks.map((w) => ({ ...w, draft: false })),
    ...posts.map((p) => ({ date: formatDate(p.data.date), title: p.data.title, url: postUrl(p), description: p.data.summary, draft: !isPublic(p) })),
  ];
  const published = posts.some(isPublic);
  return { items, empty: published ? undefined : writingEmpty, posts };
}

export function getCurrentWork(): typeof currentWork {
  return currentWork;
}

export function paperUrl(entry: Paper): string {
  return `/research/${entry.id}/`;
}

/** The "My contribution" section of a paper page, when the paper has one. */
export function contributionUrl(entry: Paper): string | undefined {
  return entry.data.contribution ? `${paperUrl(entry)}#${labels.contributionId}` : undefined;
}

export function projectUrl(entry: Project): string {
  return `/projects/${entry.id}/`;
}

export function entryUrl(entry: Entry): string {
  return entry.collection === 'research' ? paperUrl(entry) : projectUrl(entry);
}

export function groupOf(entry: Entry): GroupKey {
  return entry.collection === 'research' ? 'research' : 'projects';
}

/** "3 papers, 2025 to 2026": the count, then the range of the years that are given. */
export function countLine(group: GroupKey, items: { data: { year?: number | undefined } }[]): string {
  if (!items.length) return '';
  const [one, many] = groups[group].noun;
  const count = `${items.length} ${items.length === 1 ? one : many}`;
  const years = items.map((i) => i.data.year).filter((y): y is number => typeof y === 'number');
  if (!years.length) return count;
  const lo = Math.min(...years);
  const hi = Math.max(...years);
  return `${count}, ${lo}${hi > lo ? ` to ${hi}` : ''}`;
}

/** The previous and next items of a list (entries of one group, or posts). */
export function neighboursOf<T extends { id: string }>(list: T[], item: T): { prev: T | undefined; next: T | undefined } {
  const i = list.findIndex((e) => e.id === item.id);
  return { prev: i > 0 ? list[i - 1] : undefined, next: i >= 0 ? list[i + 1] : undefined };
}

export interface Section {
  /** The heading text, from "## Heading" in the Markdown. */
  name: string;
  /** The anchor, for example "s-result". */
  id: string;
  html: string;
}

/** The anchor for a section heading: "Beyond research" gives "s-beyond-research". */
export function sectionId(name: string): string {
  return `s-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
}

/** Split an entry's rendered Markdown into its "## " sections. */
export function sections(entry: Entry): Section[] {
  const html = entry.rendered?.html ?? '';
  const heads = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)];
  return heads.map((m, i) => {
    const start = (m.index ?? 0) + m[0].length;
    const end = i + 1 < heads.length ? (heads[i + 1]?.index ?? html.length) : html.length;
    const name = (m[1] ?? '').trim();
    return { name, id: sectionId(name), html: html.slice(start, end).trim() };
  });
}

/** "ICDAR 2026 · Poster": the venue and, if given, how the paper was presented. */
export function venueLine(p: Paper): string[] {
  return p.data.presentation ? [p.data.venue, p.data.presentation] : [p.data.venue];
}

/** "Course project · Computer Vision · 2025 · with Akshat Shah", "Side project · Invite only" */
export function projectMeta(p: Project, opts: { course?: boolean } = {}): string[] {
  const parts = [p.data.kind];
  if (opts.course !== false && p.data.course) parts.push(p.data.course);
  if (p.data.year) parts.push(String(p.data.year));
  if (p.data.status) parts.push(p.data.status);
  if (p.data.collaborators.length) parts.push(`with ${p.data.collaborators.join(' and ')}`);
  return parts;
}

/** True when the paper marks equal contribution, so lists add the footnote. */
export function hasEqualContribution(p: Paper): boolean {
  return p.data.authors.some((a) => a.equalContribution);
}

export function figuresAfter(entry: Entry, place: string): Figure[] {
  return entry.data.figures.filter((f) => f.after === place);
}

/** The figure shown as the entry's picture in lists. */
export function thumbnail(entry: Entry): Figure | undefined {
  return entry.data.figures.find((f) => f.thumbnail);
}

/** A chart placed on an entry, with its data. */
export type Chart = Entry['data']['charts'][number] & { data: DotPlotData };

const withData = (c: Entry['data']['charts'][number]): Chart => ({ ...c, data: charts[c.id] });

export function chartsAfter(entry: Entry, place: string): Chart[] {
  return entry.data.charts.filter((c) => c.after === place).map(withData);
}

/** The chart shown as the entry's picture in lists, when the entry has no thumbnail figure. */
export function chartThumbnail(entry: Entry): Chart | undefined {
  const c = entry.data.charts.find((x) => x.thumbnail);
  return c ? withData(c) : undefined;
}

/** The DOI link of a paper, if it has one. */
export function doiUrl(p: Paper): string | undefined {
  return p.data.links.find((l) => l.url.startsWith('https://doi.org/'))?.url;
}
