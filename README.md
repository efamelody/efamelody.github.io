# efamelody.github.io

Personal portfolio and blog for **Nur Izfarwiza** — a software engineer and
computer science graduate from the University of Sheffield.

The site is a statically exported Next.js app. It showcases selected work
(client and product builds), research and university projects, work
experience, campus involvement, and a blog.

## Stack

| Concern            | Choice                                            |
| ------------------ | ------------------------------------------------- |
| Framework          | Next.js 14 (App Router, `output: "export"`)        |
| UI                 | React 18, TypeScript (strict)                      |
| Styling            | Tailwind CSS 3.4 with a custom pink scale          |
| Animation          | Framer Motion                                     |
| Content            | Markdown via `react-markdown` + `remark-gfm`        |
| Icons              | lucide-react                                      |
| Fonts              | Montserrat (headings) / Lato (body), via `next/font` |

## Local development

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

## Build

```bash
pnpm build
```

Static export writes the deployable site to `out/`.

Type check without emitting:

```bash
node node_modules/typescript/bin/tsc --noEmit
```

## Repository structure

```
src/
  app/
    layout.tsx          # Root layout, font variables, metadata
    page.tsx            # Home page: section order
    globals.css         # Design tokens (CSS variables) + base styles
    blog/
      layout.tsx        # Blog fonts + scoped Y2K stylesheet
      blog.css          # Y2K design system, scoped under .y2k-blog
      page.tsx          # Y2K blog index (Blogger posts, pre-rendered)
      [id]/page.tsx     # Blogger post by ID + legacy markdown posts
      _components/      # Y2K blog UI components
      _lib/             # Blogger API client + post helpers
  app/fonts/            # Self-hosted woff2 fonts (portfolio + blog)
  components/           # UI components (Navbar, Hero, PortfolioGrid, ...)
  data/
    portfolio.ts        # All project and experience content
  hooks/
    useSmoothScroll.ts  # Anchor scrolling for in-page navigation
  lib/
    assets.ts           # Public asset path helpers
  types/
    index.ts            # Project, Experience, SocialLink types
public/
  img/portfolio/        # Project screenshots
  img/experience/       # Campus involvement photos
  assets/files/         # Dissertation and report PDFs
```

## Content model

All portfolio content lives in `src/data/portfolio.ts` as a typed
`Project[]`. Each project carries:

- `slug` — stable identifier used in the browser tab and deep links.
- `track` — `work` (selected work) or `research` (research and exploration);
  drives the grouping and filter pills on the home page.
- `status` — `live`, `beta`, `in-development`, `prototype`, or `archived`;
  rendered as a semantic badge.
- `screenshot` / `img` — image used for the card and modal hero. A missing
  file degrades to a "Screenshot pending" placeholder rather than a broken
  image.
- `content` — the case study, written in Markdown with a consistent
  structure: the problem, what it does, how it's built, engineering
  decisions, and where it stands today.

To add a project, append an entry to `projects` and drop its screenshot into
`public/img/portfolio/`.

## Blog

`/blog` is a Y2K-styled blog front end that pulls posts from Blogger at build
time, so it works with the static GitHub Pages export (no runtime API routes).
Post pages are pre-rendered at `/blog/<blogger-post-id>`; the original three
markdown posts in `src/data/blog.ts` are untouched and stay reachable at their
existing `/blog/<slug>` URLs.

Build-time environment variables (set as GitHub repository secrets, never
committed):

| Variable          | Description                                              |
| ----------------- | -------------------------------------------------------- |
| `BLOGGER_API_KEY` | Blogger API v3 key (server-side/build only)              |
| `BLOGGER_BLOG_ID` | Numeric Blogger blog ID                                  |

When publishing a new post on Blogger, `.github/workflows/deploy.yml` can be
triggered instantly through a `repository_dispatch` event of type
`blogger-publish`. `scripts/blogger-publish-trigger.gs` is a Google Apps
Script that polls Blogger every five minutes and fires that event from a
time-driven trigger; see the header of that file for setup steps (script
properties + `installTrigger`).

### Travel scrapbook

`/blog/travel` turns Blogger posts into a travel scrapbook: a lazy-loaded 3D
globe (`react-globe.gl`) with visited countries highlighted and city pins, plus
passport-stamp country cards. Each country gets a pre-rendered scrapbook spread
at `/blog/travel/<country>` with a city filter, polaroid photo wall, and the
post stories.

Tag travel posts in Blogger with labels:

- `country:<Country>` — required to place the post on the globe, e.g.
  `country:Malaysia`, `country:South Korea`.
- `city:<City>` — optional, repeatable for multi-city trips, e.g. `city:Seoul`
  and `city:Busan`. Posts appear under every city they are tagged with; the
  same city across posts is merged.
- A post with only `city:` labels also counts as travel; the country is
  inferred from the city lookup when unambiguous.
- `visited:<date>` - optional trip date shown in the scrapbook (country date
  range, story chip, polaroid dates, and ordering). Accepts `YYYY`,
  `YYYY-MM`, or `YYYY-MM-DD`, e.g. `visited:2025-03` or `visited:2025-03-10`.
  Falls back to the Blogger publish date when omitted or invalid. Regular
  `/blog` listings still show the publish date.

Photo captions come from the post images in this order: `<figcaption>` inside
the same `<figure>`, the image `title` attribute, the wrapping link's `title`,
then the image `alt` attribute; photos without any of these fall back to the
post title. In Blogger you can set the image **Title** (or Alt text) field, or
use HTML view with `<figure><img ...><figcaption>Caption</figcaption></figure>`.

Posts with a `country:` or `city:` label are hidden from the regular `/blog`
index. Optional Blogger Location field coordinates override single-city pins;
other cities are resolved at build time from a bundled GeoNames city list, with
the country centroid as the final fallback. No runtime geocoding is used.

Bundled geo data:

- `public/geo/countries-50m.geojson` — Natural Earth Admin 0 countries (public
  domain), properties stripped and coordinates rounded.
- `src/app/blog/_lib/cities.json` — pruned GeoNames `cities15000` dataset
  (build-time only, not shipped to the browser). GeoNames data is licensed
  under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) builds the site and publishes
the `out/` directory to GitHub Pages on every push to `main`, every
`repository_dispatch` (`blogger-publish`), and manual `workflow_dispatch`.

## Legacy

`_site/` contains the output of the previous Jekyll-based version of this
site. It is not part of the build and is not deployed.
