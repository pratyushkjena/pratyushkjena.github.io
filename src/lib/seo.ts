/** Structured data (JSON-LD) for the pages. */
import { site } from '../config/site';
import { doiUrl, paperUrl, type Paper } from './content';

export function personJsonLd(imageUrl: string): Record<string, unknown> {
  const sameAs: string[] = [site.scholar, site.github, site.orcid];
  if (site.linkedin) sameAs.push(site.linkedin);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    alternateName: site.alternateName,
    url: `${site.url}/`,
    email: `mailto:${site.email}`,
    image: imageUrl,
    affiliation: { '@type': 'CollegeOrUniversity', name: site.affiliation },
    sameAs,
  };
}

export function articleJsonLd(paper: Paper): Record<string, unknown> {
  const d = paper.data;
  const doi = doiUrl(paper);
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: d.title,
    name: d.title,
    url: `${site.url}${paperUrl(paper)}`,
    author: d.authors.map((a) =>
      a.isOwner ? { '@type': 'Person', name: a.name, url: `${site.url}/` } : { '@type': 'Person', name: a.name },
    ),
    datePublished: String(d.year),
    isPartOf: { '@type': 'CreativeWork', name: d.venueName },
    ...(d.award ? { award: d.award } : {}),
    ...(doi ? { sameAs: doi } : {}),
  };
}
