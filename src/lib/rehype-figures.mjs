// @ts-check
/**
 * Markdown figures: a paragraph that holds only an image with a title,
 *   ![Alt text](./picture.png "Caption text")
 * becomes <figure><img alt="Alt text"><figcaption>Caption text</figcaption></figure>.
 * Runs before Astro optimises the image, so the image is still processed.
 */

/** @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: Node[] }} Node */

/** @param {Node} node */
function isBlank(node) {
  return node.type === 'text' && /^\s*$/.test(node.value ?? '');
}

/** @param {Node} node */
function walk(node) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    if (child.type === 'element' && child.tagName === 'p' && child.children) {
      const kids = child.children.filter((c) => !isBlank(c));
      const img = kids[0];
      const caption = img?.properties?.['title'];
      if (kids.length === 1 && img && img.tagName === 'img' && typeof caption === 'string' && caption.trim()) {
        delete img.properties?.['title'];
        return {
          type: 'element',
          tagName: 'figure',
          properties: {},
          children: [img, { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: caption }] }],
        };
      }
    }
    walk(child);
    return child;
  });
}

export function rehypeFigures() {
  /** @param {Node} tree */
  return (tree) => walk(tree);
}
