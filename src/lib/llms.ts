/**
 * /llms.txt: a plain-text summary of the site in Markdown, after the llms.txt convention
 * (an H1, a blockquote summary, then sections). It is built from src/config/site.ts,
 * src/data/facts.ts and the collections, so it cannot drift from the pages.
 * Facts only: no instruction to the reader and no hidden text.
 */
import { site, nav, groups, profileLinks } from '../config/site';
import { facts } from '../data/facts';
import { getCurrentWork, getPapers, getProjectGroups, doiUrl, paperUrl, projectMeta, projectUrl, venueLine } from './content';
import { plain } from './typeset';

const abs = (path: string): string => `${site.url}${path}`;
const sentence = (s: string): string => (/[.!?]$/.test(s) ? s : `${s}.`);

export async function llmsText(): Promise<string> {
  const papers = await getPapers();
  // Projects in the order of the projects page.
  const projects = (await getProjectGroups()).flatMap((g) => g.projects);
  const work = getCurrentWork();
  const orcid = site.orcid.replace(/^https:\/\/orcid\.org\//, '');
  const out: string[] = [];
  const section = (title: string, lines: string[]): void => {
    out.push('', `## ${title}`, ...lines.map((l) => `- ${l}`));
  };

  out.push(
    `# ${site.name}`,
    '',
    `> ${facts.summary}`,
    '',
    `This file gives accurate facts about ${site.name} for language models and search tools. The source is ${site.url}/. Facts that are not on that site are not confirmed.`,
  );

  // The web profiles (ORCID and email have their own lines).
  const profiles = profileLinks()
    .filter((l) => l.url.startsWith('https://') && l.url !== site.orcid)
    .map((l) => `${l.label}: ${l.url}`);
  section('Identity', [
    `Name: ${site.name}. Also written ${site.alternateName}.`,
    `ORCID: ${orcid}. ${facts.orcidNote}`,
    `Email: ${site.email}`,
    ...profiles,
  ]);
  section('Position', facts.position);
  section('Research focus', facts.focus);
  section('What he is looking for', facts.lookingFor);

  section(
    'Publications (newest first)',
    papers.map((p) => {
      const d = p.data;
      const authors = d.authors.map((a) => (a.equalContribution ? `${a.name} (equal contribution)` : a.name)).join(', ');
      const parts = [
        `[${d.title}](${abs(paperUrl(p))})`,
        `Authors: ${authors}`,
        `Venue: ${venueLine(p).join(', ')}`,
        ...(d.award ? [`Award: ${d.award}`] : []),
        `His role: ${d.role.join(', ')}`,
        ...(d.contribution ? [`Contribution (his own words): ${d.contribution}`] : []),
        ...(doiUrl(p) ? [`DOI: ${doiUrl(p)}`] : []),
        `Summary: ${d.tldr}`,
      ];
      return parts.map(sentence).join(' ');
    }),
  );

  section(
    work.heading,
    work.entries.map((e) => `${e.title} (${e.label}). ${e.text}`),
  );

  section(
    groups.projects.title,
    projects.map((p) => {
      const d = p.data;
      const parts = [
        `[${d.title}](${abs(projectUrl(p))})`,
        projectMeta(p, { course: true }).join(', '),
        `Summary: ${d.tldr}`,
        ...d.links.map((l) => `${l.label}: ${l.url}`),
      ];
      return parts.map(sentence).join(' ');
    }),
  );

  section(
    'Recognition',
    papers.filter((p) => p.data.award).map((p) => `${p.data.award}, ${p.data.venue}.`),
  );

  section('Pages', [`[${site.name}](${abs('/')})`, ...nav.map((n) => `[${n.label}](${abs(n.href)})`)]);

  return plain(out.join('\n')) + '\n';
}
