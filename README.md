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

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) builds the site and publishes
the `out/` directory to GitHub Pages on every push to `main`, every
`repository_dispatch` (`blogger-publish`), and manual `workflow_dispatch`.

## Legacy

`_site/` contains the output of the previous Jekyll-based version of this
site. It is not part of the build and is not deployed.
