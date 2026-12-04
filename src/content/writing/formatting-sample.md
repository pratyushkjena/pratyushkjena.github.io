---
title: Formatting sample
date: 2026-12-05
summary: A sample that shows how a post looks. It is a draft, so it is never built and never in the feed.
tags: [sample]
draft: true
publicApproved: false
---

This file is a formatting sample, not a post. It shows each element a post can use. It is never built: `draft: true` keeps it out of the site and the feed. Run `npm run dev` to see it at /writing/formatting-sample/.

## A section heading

A paragraph of running text. Keep paragraphs short. Use **bold** for a term on first use and `code` for file names and commands. A link looks like [this link](https://example.org/).

### A smaller heading

- A list item.
- A second list item.

1. A numbered step.
2. A second numbered step.

> A quotation sits on its own, with a rule on the left.

## Code

```python
def mean(values: list[float]) -> float:
    """Return the arithmetic mean."""
    return sum(values) / len(values)
```

## A figure

Write the caption as the image title, in quotes after the path.

![Two boxes joined by an arrow.](../../assets/writing/formatting-sample/sample-figure.svg "A figure with a caption. The caption comes from the image title.")

## A footnote

A sentence can carry a footnote.[^1] The footnotes collect at the end of the post.

[^1]: The text of the footnote.
