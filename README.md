# Personal website

This is the source of https://pratyushkjena.github.io.
The site is a static site built with [Astro](https://astro.build).
The build output is plain HTML, CSS and three small scripts (theme toggle, "On this page", "Copy summary").

## Pages

| Address | What it shows |
|---|---|
| `/` | The short version: introduction, three papers, the projects, writing and recent events. |
| `/research/` | Every paper, newest first, then the work in progress (`#current-work`). |
| `/research/<slug>/` | One paper. |
| `/projects/` | Every project, in its group. |
| `/projects/<slug>/` | One project. |
| `/writing/` | Posts and reports. |
| `/writing/<slug>/` | One post. |
| `/about/` | Background, research, beyond research. |
| `/rss.xml` | The feed of published posts. |
| `/llms.txt` | A plain-text summary of the site, made from the site data. |
| `/sitemap.xml` | Every public page. |

## Architecture

Pages only put components together and pass them data. Components take their words from
`src/config/site.ts` and `src/data/`, and their sizes and colours from `src/styles/tokens.css`.
Each component has its own scoped `<style>`.

```
src/
  config/site.ts        name, links, navigation, the groups (Research, Projects, Writing),
                        the project groups, and every interface word (labels)
  data/                 copy that is not an entry
    home.ts             homepage introduction, glance list, recent events
    about.ts            About copy; the paper paragraphs come from the entries
    writing.ts          writing that lives elsewhere (shown first in the list)
    current-work.ts     the two works in progress (no page of their own)
    facts.ts            the plain facts for /llms.txt
    charts.ts           the drawn charts by name; their data sits beside it (finfuse-results.ts)
  content/              Markdown entries: research/, projects/, writing/
  content.config.ts     the fields of each kind of entry
  lib/
    content.ts          the only code that reads entries and data; drops what is not public
    typeset.ts          no-break helpers and the meta-line separators
    charts.ts           the chart data type and its scale
    seo.ts, og.ts       structured data and the social preview image
    llms.ts             builds /llms.txt
    rehype-figures.mjs  turns a Markdown image with a title into a figure with a caption
  components/
    layout/   BaseLayout, SiteHeader, SiteFooter, Band (full-width band), Section (header with rule)
    ui/       TextLink, ArrowLink, Arrow, LinkRow, Breadcrumb, Plate, Picture, Prose, QuietNote, ProfileLinks
    home/     Hero, GlanceList, Timeline
    lists/    PaperList, PaperRow, ProjectList, ProjectRow, CurrentWorkList, WritingList,
              ListRow (the frame every row shares), RowTitle
    detail/   DetailLayout (On this page column), DetailHeader, OnThisPage, DetailSection,
              Pager, Authors, Numbers, EntryDetail (a paper or project page), PostBody
    about/    Background, ResearchThemes, CopySummary
    charts/   DotPlot (inline SVG in the site colours), DotPlotMini (list picture), ChartTable, ChartFigure
  pages/      one file per route; the [slug] files make the detail pages
  scripts/    theme.ts, toc.ts (marks the section in view), copy.ts
  styles/     tokens.css (colours, type, spacing), base.css (reset, links, shared type roles),
              fonts.css, global.css (imports the three)
```

The homepage and the index pages use the same list components. The homepage passes `limit`
to show fewer rows. Detail pages, About and posts share `DetailLayout`: from 1000px up,
"On this page" is a sticky list in the left column; below 1000px it is one row of links under the header block.

### Add a section to a detail page

- For one paper or project: add a `## Heading` to its Markdown file. The section appears on the page
  and in "On this page". A figure joins it with `after: Heading`; the number block with `numbersAfter: Heading`.
- For every paper and project: add a `<DetailSection id={sectionId(name)} title={name}>` in
  `src/components/detail/EntryDetail.astro`, and add `{ id, name }` to the `toc` list in the same file.
  Put the section name in `labels` in `src/config/site.ts`.

## The public rule

An entry shows on the site only when it has `publicApproved: true` and does not have `draft: true`.
This applies to every page, the lists, the sitemap, the feed, `/llms.txt` and the metadata.
Set `publicApproved: true` only after the text and the figures are approved.
Unapproved text must not go into this repository at all, because the repository is public.

- `draft: true` keeps an entry out of every build. In `npm run dev` a draft post shows in the writing list
  and at its address with a "Draft" mark, so you can read it before you publish it.
- `publicApproved: false` also keeps an entry out of every build.

## Add a paper

1. Copy a file in `src/content/research/` and give it a new name. The `slug` field gives the URL, `/research/<slug>/`.
2. Fill in the fields. `order` sets the position in lists (1 is first; papers are newest first). `venue` is the short venue,
   `presentation` how it was presented (for example `Poster`). `role` is a list, for example
   `[Equal contribution, Corresponding author]`. `theme` is the heading it goes under on the About page.
   `about` is its paragraph on the About page. `contribution` (optional) is your own account of your part: it becomes
   the "My contribution" section after the Summary, with a link to it in the paper's rows and page header.
3. Write the sections under `## ` headings, for example `## Problem`.
4. Put figures in `src/assets/figures/<slug>/`. List each one under `figures` with `alt`, `caption` and `after`.
   `after: tldr` puts the figure in the Summary; `after: Result` puts it after the Result section.
   Mark one figure `thumbnail: true` to show it beside the paper in the lists (the whole figure, never a crop);
   without one the list shows the short title on a plain tile.
5. A figure that is not your own needs `credit` (text, licence and licence URL).
6. Run `npm run build` and `npm test`.

## Add a project

Do the same in `src/content/projects/`. A project has `kind` and `group`, and optionally `year`, `status`
(for example "Invite only"), `course`, `collaborators` and `note`. `group` puts it under a heading on the projects
page; the groups and their order are `projectGroups` in `src/config/site.ts`, and `order` sets the order inside
a group, the pager and `/llms.txt`. `onHome: false` keeps it off the homepage (the projects page lists every project).
Mark one figure `thumbnail: true` to show it in the project lists; without one the list shows the name on a plain tile.
A drawn chart goes in `charts:` with the name it has in `src/data/charts.ts`, `after`, `alt` and `caption`;
with `thumbnail: true` its marks also make the list picture. The page shows its values in a table under it.
`links` and `figures` may be empty: the page then has no link row and no figures.

## Write a post

1. Add a Markdown file to `src/content/writing/`. The file name gives the URL, `/writing/<file-name>/`.
2. Fill in `title`, `date` (YYYY-MM-DD), `summary` (one or two sentences for the list and the feed), `tags`,
   `draft` and `publicApproved`. Start with `draft: true` and read it with `npm run dev`.
3. Use `##` and `###` headings, fenced code blocks with a language (they are highlighted in both themes),
   and footnotes (`[^1]`). For a figure, put the image in `src/assets/writing/<file-name>/` and write the caption
   as the image title: `![Alt text](../../assets/writing/<file-name>/picture.png "Caption.")`.
4. To publish, set `draft: false` and `publicApproved: true`. The post then shows in `/writing/`, in the feed and in the sitemap.
   The line "Essays and notes will collect here." goes away with the first published post.

`src/content/writing/formatting-sample.md` shows every element. It is a draft and never builds.

## /llms.txt

`/llms.txt` is a plain-text summary in Markdown (an H1, a blockquote, then sections), after the llms.txt convention.
`src/lib/llms.ts` makes it at build time from `src/config/site.ts`, `src/data/facts.ts`, the current-work data and the
public entries, so it changes with the site. It holds facts only: no instruction to the reader and no hidden text.
`npm test` checks that, and that every link, number and address in it is also on the site.
The About page has a "Copy summary" button that copies the file; the footer links to it.

## Captions and figures

A caption says only what the labels in the figure say. Never crop a figure so that a panel is cut. Never change its colours.
`srcNarrow` is an optional version for screens up to 600px wide. It must show the same panels, only rearranged.
`srcDark` is an optional version for the dark theme. In the dark theme, figures without one sit on the raised plate
with a 1px edge and are dimmed slightly (`--figure-filter`); photos are never dimmed.
Photos lose all metadata (EXIF, GPS, XMP) in the build.

## Colours

`src/styles/tokens.css` has the colours of both themes: `ground` (page), `surface` (bands), `raised` (plates, header),
`rule`, `rule-strong`, `ink`, `ink-2` (muted), `ink-3` (quiet labels), `accent` (links), `accent-hover`, `focus`
and `underline` (link underline at rest). `npm test` computes the contrast of every text colour on every background
and fails below ink 7:1, ink-2 and ink-3 4.5:1, accent 4.5:1 (7:1 in the dark theme), rule 1.5:1.
Links are underlined at rest; titles that are links stay in the ink colour.

## Text that stays on one line

In `src/data/*.ts` and `src/config/site.ts`, text between `{{` and `}}` does not break across lines.
Text between `[[` and `]]` does not break on screens narrower than 400px.
In the homepage introduction and in the About text, `[label](https://address)` makes a link to another site
and `[label](/path/)` a link to a page of this site.
It fixes one short line in the homepage intro on phones.
In an entry, list such phrases under `nowrap`.
In running text, hyphenated names such as DM-VIO and dates such as "20 December" never break.
The list of names is in `src/lib/typeset.ts`.

## Profile links

`profileLinks()` in `site.ts` gives the links in the hero, in the footer of every page and in `/llms.txt`.
Two fields are optional. When `linkedin` holds a URL, that link shows after GitHub. When `resume` holds a URL, `Resume` shows first.
Set a field to `undefined` to hide its link everywhere. The resume is only a link: do not put the file in this repository.

## Build and test

You need Node 20.19 or newer and npm.

```sh
npm install
npm run dev            # local server with live reload
npm run build          # writes the site to dist/
npm run preview        # serves dist/
npm run check          # type checks (astro check and tsc)
npm test               # checks dist/ and the source files
npm run test:browser   # checks the pages in a browser
```

`npm test` first checks the colour tokens (`scripts/test-tokens.mjs`; it prints the contrast table).
Then it checks that every internal link and file exists, that every page has its title and metadata,
that the sitemap lists exactly the public pages, that the header links go to the index pages and mark the current one,
that drafts and unapproved entries are not built and not in the feed, that the work in progress appears only in its
places, that `/llms.txt` has its sections and facts only, that no held-back or forbidden text is present,
that the only email address is the institute address, and that the font has every character on the pages.
Private strings that must never ship are listed in a local, untracked file, `.private/site-guards.json`.
When that file is present, `npm test` also checks for them; in a fresh clone it says that it skipped this check.

`npm run test:browser` uses `playwright-core` with a Chromium build. Install one with
`npx playwright-core install chromium-headless-shell` if you do not have it.
It loads every page at seven screen widths and checks the theme toggle, keyboard focus (never under the sticky header),
anchor targets, the "On this page" marking, the feed, `/llms.txt` and "Copy summary", reduced motion,
and accessibility in both themes (axe-core).

## Deploy

GitHub Pages serves the `main` branch. The source lives on its own branch.

```sh
DEPLOY_TMP=/a/directory/with/space npm run deploy
```

The script refuses to run with uncommitted changes. It builds and tests the site.
Then it makes a temporary git worktree of `main` in `DEPLOY_TMP`, replaces its contents with `dist/`, commits, and pushes.
It never force-pushes. If `main` moved meanwhile, the push fails and nothing is lost.

## Font

The site uses one font, Nunito, from the Google Fonts repository (`ofl/nunito/`).
It is self-hosted as one upright variable file, weights 400 to 700, cut down to the characters the site uses.
The licence is in `public/fonts/Nunito-OFL.txt`.
Nunito has no arrows and no tabular figures. The arrows on the site are drawn as inline SVG (`ui/Arrow.astro`).
Code in posts uses the system monospace font.

If you add text with a character outside the subset (for example an accented letter), `npm test` names it.
Make a new subset from `Nunito[wght].ttf` with fontTools:

```sh
fonttools varLib.instancer "Nunito[wght].ttf" wght=400:700 -o nunito-400-700.ttf
pyftsubset nunito-400-700.ttf --output-file=public/fonts/nunito-latin-wght400-700.woff2 \
  --flavor=woff2 --no-hinting --layout-features='kern,liga,calt,ccmp,locl,mark,mkmk,case' \
  --unicodes='U+0020-007E,U+00A0,U+00A9,U+00B7,U+00D7,U+2018-2019,U+201C-201D,U+2026'
```

Add the new characters to `--unicodes`.
