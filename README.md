# Kathagora

*Kathā* (story) + *Agora* (gathering place): a blog for stories about cinema, books and novels, with an admin panel for writing and publishing them.

Built with Next.js 16, React 19, Tailwind CSS 4, Motion, Tiptap and Drizzle ORM. It deploys to **Vercel** with **Neon Postgres** (stories) and **Vercel Blob** (images).

---

## Features

**Reader site**
- A home page with a full-screen featured story, a scrolling category band, the latest stories, editor's picks, category cards and a closing manifesto.
- Story pages with a reading-progress bar, a parallax cover, a drop cap, an "About the work" card (film or book, director or author, year, star rating), tags, sharing and related stories.
- A library page (`/stories`) with instant search across titles, films, books, authors and tags, plus category filters.
- A page for each category (`/category/cinema`, …), an About page and a custom 404 page.
- Dark and light themes; layouts for mobile, tablet and desktop; animations that respect the system's *reduce motion* setting.
- SEO: per-story metadata, Open Graph and Twitter cards, JSON-LD, `sitemap.xml`, `robots.txt` and an RSS feed at `/feed.xml`.

**Writers' desk (`/admin`)**
- Password-protected, with a signed, http-only session cookie.
- A dashboard with story counts, recent stories and a per-category breakdown.
- A story list with filters (all, published, drafts, featured), search, one-click feature, publish or unpublish, preview and delete.
- A rich editor: headings, bold, italic, underline, strikethrough, highlight, quotes, lists, scene breaks, links and images. Add images by upload, drag-and-drop, paste or URL.
- A cover image uploader with drag-and-drop, upload progress, and an option to use an image URL instead.
- Category, tags, author, custom URL and "About the work" details for each story.
- Drafts save themselves a couple of seconds after you stop typing. `Ctrl/⌘ + S` saves at any time. Drafts can be previewed exactly as readers will see them.
- Category management: create, edit and delete categories, each with its own name, URL, description and colour.

---

## Run it locally

No accounts needed. Without database or Blob settings, the app uses a built-in Postgres (PGlite) stored in `./.data` and saves uploaded images to `./public/uploads`.

```bash
npm install
npm run dev
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin (local password: **`kathagora`**)

To use your own password locally, copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD`.

---

## Deploy to Vercel

1. **Import the repository.** In [vercel.com/new](https://vercel.com/new), import this repo. The framework is detected as Next.js automatically.
2. **Add a database.** Open your project → **Storage** → **Create Database** → **Neon (Postgres)** → connect it to the project. This sets `DATABASE_URL`.
3. **Add image storage.** Open **Storage** → **Create** → **Blob**, choose **Public** access, and connect it to the project. This sets `BLOB_READ_WRITE_TOKEN`.
4. **Set the admin password.** Open **Settings → Environment Variables** and add:
   - `ADMIN_PASSWORD`: a long, private password.
   - `NEXT_PUBLIC_SITE_URL` (optional): your final domain, e.g. `https://kathagora.com`. Without it, the Vercel production domain is used.
5. **Deploy, or redeploy** if the first build ran before the storage was connected.

On every build, `npm run build` first applies the database migrations in `./drizzle` to Neon, including the four starter categories (Cinema, Books, Novels, Short Stories), and then builds the site.

Then go to `https://your-domain/admin`, sign in, and write your first story.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Migrate the database (when `DATABASE_URL` is set), then build |
| `npm start` | Serve the production build |
| `npm run lint` / `npm run typecheck` | Run ESLint / TypeScript checks |
| `npm run db:generate` | Create a migration after changing `src/lib/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |

## Project structure

```
src/
  app/
    (site)/            Reader pages: home, stories, story, category, about
    admin/
      login/           Sign-in screen
      (panel)/         Dashboard, stories, editor, categories (protected)
      preview/[id]/    Draft preview
    api/upload/        Image uploads (Vercel Blob or local)
    feed.xml/          RSS feed
    sitemap.ts, robots.ts, icon.svg, not-found.tsx
  components/
    site/              Reader UI (hero, cards, article, header, footer…)
    admin/             Admin UI (sidebar, editor, tables, dialogs…)
    ui/                Shared primitives (buttons, fields, logo, images)
  lib/
    db/                Drizzle schema + Neon/PGlite connection
    data/              Cached public queries and guarded admin queries
    actions/           Server actions (stories, categories, auth)
    auth.ts, auth-token.ts, sanitize.ts, storage.ts, utils.ts
  proxy.ts             Redirects signed-out visitors from /admin to the login page
drizzle/               SQL migrations (+ starter categories)
```

## How it works

- **Caching.** Public pages use Next.js Cache Components: they are served as prerendered static pages and refreshed the moment you publish, edit or delete a story (`updateTag`).
- **Security.** Every admin read and every server action re-checks the session; the proxy is only a first redirect. Story HTML is sanitised on save, and uploads are restricted to images of up to 15 MB.
- **Images.** Uploads go directly from the browser to Vercel Blob, so large photos are not limited by Vercel's function upload size cap. Blob and local images are optimised with `next/image`.
