import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/config/site";
import { CACHE_TAG, getLatestStories } from "@/lib/data/public";

function escape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function buildFeed() {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG);

  const stories = await getLatestStories(30);
  const items = stories
    .map((s) => {
      const url = `${siteConfig.url}/stories/${s.slug}`;
      return `
    <item>
      <title>${escape(s.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      ${s.publishedAt ? `<pubDate>${new Date(s.publishedAt).toUTCString()}</pubDate>` : ""}
      <description>${escape(s.excerpt)}</description>
      ${s.category ? `<category>${escape(s.category.name)}</category>` : ""}
      <author>${escape(s.authorName)}</author>
    </item>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(siteConfig.name)}</title>
    <link>${siteConfig.url}</link>
    <description>${escape(siteConfig.description)}</description>
    <language>en</language>
    <atom:link href="${siteConfig.url}/feed.xml" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>`;
}

export async function GET() {
  return new Response(await buildFeed(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
