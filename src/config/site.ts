function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  name: "Kathagora",
  tagline: "A gathering place for stories",
  description:
    "Kathagora celebrates stories — from the cinema screen to the printed page. Essays, reflections and reviews on films, books and novels.",
  url: resolveSiteUrl(),
  defaultAuthor: "The Kathagora Desk",
  locale: "en_US",
} as const;
