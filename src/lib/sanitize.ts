import "server-only";

import sanitizeHtml from "sanitize-html";

/** Whitelist for story bodies written in the admin editor. */
export function sanitizeStoryHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h2", "h3", "h4", "blockquote", "ul", "ol", "li",
      "strong", "b", "em", "i", "u", "s", "mark", "code", "pre",
      "a", "img", "figure", "figcaption", "hr",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          ...(attribs.href?.startsWith("http")
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {}),
        },
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, loading: "lazy" },
      }),
    },
    exclusiveFilter: (frame) =>
      frame.tag === "p" && !frame.text.trim() && frame.mediaChildren.length === 0,
  });
}
