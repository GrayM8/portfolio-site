# graymarshall.dev

Source of [graymarshall.dev](https://www.graymarshall.dev), the portfolio of Gray Marshall: autonomous driving software, real-time systems, and production web platforms.

One set of content, two ways to read it:

- **Editorial** (`/`): a magazine layout with the work, experience and notes, and a case study per project at `/projects/<slug>`.
- **Terminal** (`/tui`): the same content behind a prompt. Start with `help`.

The header switches between them. The theme (dark by default) is remembered and applied before first paint.

## Stack

- [Next.js 16](https://nextjs.org) App Router, React 19, TypeScript, Tailwind CSS 4
- `next/og` for the social cards and icons, with Fraunces bundled in `src/lib/fonts`
- PostHog through a same-origin proxy (`/ingest`), Vercel Analytics and Speed Insights
- Hosted on Vercel

## Development

Needs Node.js 20.9 or later.

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # the build does not lint
npm run build
npm run start    # serves the build
```

Every environment variable is optional locally. Put them in `.env.local`:

| Name | Purpose | Without it |
| --- | --- | --- |
| `GITHUB_TOKEN` | Lets `/api/activity` read contribution counts. Needs only `read:user`. | The endpoint answers 503 and the activity graph stays flat. |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | Product analytics. Read at build time. | PostHog stays off. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL override. | Vercel's production domain, then `https://www.graymarshall.dev`. |

## Content

| File | Holds |
| --- | --- |
| `src/data/portfolio.ts` | Projects, roles, education, skills, notes: everything that does not depend on the date |
| `src/data/profile.ts` | The headline, summary, "now" list and descriptions, worked out for a given day |
| `src/lib/tenure.ts` | Whether a role is upcoming, current or former, and for how long |

### Dates take care of themselves

A role has a `period` for display and, where the month is not precise enough, an exact `start` and `end` day. Everything else follows from the current day in Austin: which roles read as current, how long they have lasted, the summary, the page description, and the structured data. The home social card is worded to stay true throughout, because link previews cache it.

`/`, `/tui`, the project pages, the sitemap and the manifest are static and regenerate at most once a day, when someone visits a copy that is a day old. The first visitor after a change can still get the previous day's copy; the next one gets the new page. No deploy is needed. To keep it that way, never call `new Date()` while rendering a component; pass the page's `now` down.

When you edit copy, also set `CONTENT_UPDATED` in `src/lib/site.ts` and `updated` in `portfolio.ts`. The sitemap and structured data report the first, the page shows the second.

### Adding a project

1. Put its image in `public/assets/` (see below).
2. Add an entry to `projects` in `portfolio.ts`, or to `featured` with three `bullets` to show it on the home page. Give it a `slug`, a `tagline`, an `imageAlt`, and a `seoDescription` of at most 160 characters.
3. Run `npm run build`. The page, index entry, terminal commands, sitemap entry, structured data and social card all come from that entry. The build fails if the card cannot find the image.

If the project is a product rather than source code, name its schema.org type in `src/components/seo/ProjectJsonLd.tsx`. If you retire a slug, redirect it in `next.config.ts`.

### Images and video

Files live in `public/assets/`.

- **Screenshots and photos:** WebP, about 1600px wide. `next/image` serves AVIF or WebP at the size each screen needs.
- **Diagrams and logos:** SVG where possible, passed to `next/image` with `unoptimized`.
- **Video:** short, silent H.264 MP4 with a WebP `poster`.
- **Full videos:** an H.264 MP4 with sound and a WebP poster, listed in the project's `film` field. It downloads only when someone presses play.
- **Slide decks:** a folder of 1600x900 WebP slides named `01.webp` and up, plus the PDF. List them in the project's `deck` field and the page gets a viewer.
- **Social cards:** drawn at build time from the project's title, tagline and image. The card renderer cannot read WebP, so project images are converted on the way in, and the two photos made for cards (`headshot-og.jpg`, `og-autonomy.jpg`) are JPEG.

Names carry no hash and browsers keep them for a day, so a replaced file can take that long to reach a returning visitor.

## Security headers

`next.config.ts` sets a Content-Security-Policy and the usual companions on every route. The policy is enforced and allows only this origin plus `api.open-meteo.com`, which supplies the temperature in the masthead. Anything new that loads from another host has to be added there.

## License

All rights reserved. See [LICENSE](LICENSE). The source is public for transparency; please do not reuse the design, copy or assets without permission.
