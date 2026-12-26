import type { Metadata } from "next";
import { MarqueeTicker } from "./_components/marquee-ticker";
import { PostCard } from "./_components/post-card";
import { PostCollection } from "./_components/post-collection";
import { RetroWindow } from "./_components/retro-window";
import {
  PixelCloud,
  PixelHeart,
  PixelSparkle,
  RetroDisc,
} from "./_components/y2k-decor";
import { Y2kBlogShell } from "./_components/y2k-blog-shell";
import { getAllPosts, getBlogInfo, isBloggerConfigured } from "./_lib/blogger";
import { toPostSummary } from "./_lib/post-utils";

const FALLBACK_SITE_NAME = "My Blog";
const FALLBACK_DESCRIPTION =
  "Stories, reflections, and notes — collected in one quiet corner of the internet.";

export async function generateMetadata(): Promise<Metadata> {
  const blog = await getBlogInfo();
  const siteName = blog?.name?.trim() || FALLBACK_SITE_NAME;
  const description = blog?.description?.trim() || FALLBACK_DESCRIPTION;

  return {
    title: siteName,
    description,
    alternates: { canonical: "/blog" },
    openGraph: {
      type: "website",
      siteName,
      title: siteName,
      description,
      url: "/blog",
    },
    twitter: {
      card: "summary",
      title: siteName,
      description,
    },
  };
}

function ToolbarIcon({
  direction,
}: {
  direction: "back" | "forward" | "reload";
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      className="h-3 w-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "back" && <path d="M7.5 2.5 4 6l3.5 3.5" />}
      {direction === "forward" && <path d="M4.5 2.5 8 6l-3.5 3.5" />}
      {direction === "reload" && (
        <path d="M9.5 6a3.5 3.5 0 1 1-1-2.5M9.5 1.8v2.4H7.1" />
      )}
    </svg>
  );
}

export default async function BlogPage() {
  const [blog, posts] = await Promise.all([getBlogInfo(), getAllPosts()]);
  const summaries = posts.items.map(toPostSummary);
  const [featured, ...rest] = summaries;
  const configured = isBloggerConfigured();

  const siteName = blog?.name?.trim() || FALLBACK_SITE_NAME;
  const description = blog?.description?.trim() || FALLBACK_DESCRIPTION;
  const originalSiteUrl = blog?.url?.trim();
  const totalItems = blog?.posts?.totalItems;
  const postCount =
    typeof totalItems === "number" && totalItems > 0 ? totalItems : undefined;
  const heroFile = `${
    siteName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "index"
  }.html`;
  const siteHost = originalSiteUrl
    ? originalSiteUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")
    : "localhost:3000";

  return (
    <Y2kBlogShell>
      <main className="flex-1">
        <MarqueeTicker
          siteName={siteName}
          tagline={description}
          postCount={postCount}
        />

        <section className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
          <div className="relative">
            <PixelCloud className="absolute -top-7 left-2 hidden w-24 opacity-95 sm:block sm:w-28" />
            <PixelSparkle className="animate-twinkle absolute -top-5 right-3 h-6 w-6 text-y2k-butter sm:h-8 sm:w-8" />
            <PixelHeart className="animate-float-slow absolute -bottom-4 -left-1 hidden h-7 w-7 -rotate-12 text-y2k-pink sm:block" />

            <RetroWindow title={heroFile} tone="lilac">
              <div className="flex flex-wrap items-center gap-2 border-b-2 border-y2k-ink bg-y2k-lilac-soft/60 px-3 py-2 sm:px-4">
                <span
                  aria-hidden="true"
                  className="flex items-center gap-1.5 text-y2k-ink"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg border-2 border-y2k-ink bg-white shadow-y2k-retro-xs">
                    <ToolbarIcon direction="back" />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg border-2 border-y2k-ink bg-white shadow-y2k-retro-xs">
                    <ToolbarIcon direction="forward" />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg border-2 border-y2k-ink bg-white shadow-y2k-retro-xs">
                    <ToolbarIcon direction="reload" />
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 items-center gap-2 rounded-full border-2 border-y2k-ink bg-white px-3 py-1 text-y2k-ink shadow-y2k-retro-xs">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-[2px] border border-y2k-ink bg-y2k-pink"
                  />
                  <span className="truncate font-y2k-pixel text-[9px] uppercase tracking-wider text-y2k-ink sm:text-[10px]">
                    {siteHost}
                  </span>
                  <PixelSparkle className="ml-auto hidden h-3 w-3 shrink-0 text-y2k-pink sm:block" />
                </span>
              </div>

              <div className="relative grid gap-8 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-10 lg:px-10">
                <div>
                  <p className="pixel-label">
                    <PixelSparkle className="h-3 w-3" />
                    Welcome to my internet
                  </p>
                  <h1 className="mt-4 text-balance font-y2k-display text-4xl font-bold leading-[1.02] tracking-tight text-y2k-ink sm:text-5xl lg:text-6xl">
                    {siteName}
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-7 text-y2k-muted sm:text-lg sm:leading-8">
                    {description}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    {featured && (
                      <a href="#latest" className="retro-btn" data-tone="pink">
                        Read latest <span aria-hidden="true">↓</span>
                      </a>
                    )}
                    {originalSiteUrl && (
                      <a
                        href={originalSiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="retro-btn"
                        data-tone="butter"
                      >
                        Original site <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-2">
                    <span className="sticker-chip" data-tone="pink">
                      Blogger-powered
                    </span>
                    {postCount !== undefined && (
                      <span className="sticker-chip" data-tone="mint">
                        {postCount} posts
                      </span>
                    )}
                    <span className="sticker-chip" data-tone="sky">
                      Y2K edition
                    </span>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="relative hidden min-h-[260px] lg:block"
                >
                  <div className="absolute right-0 top-0 w-60 rotate-2 rounded-2xl border-2 border-y2k-ink bg-white shadow-y2k-retro">
                    <div className="flex items-center justify-between gap-2 rounded-t-[0.85rem] border-b-2 border-y2k-ink bg-gradient-to-b from-y2k-sky-soft to-y2k-sky px-3 py-2 font-y2k-pixel text-[9px] font-bold uppercase tracking-[0.1em] text-y2k-ink">
                      <span>blog_info.txt</span>
                      <span className="flex gap-1">
                        <span className="h-2.5 w-2.5 rounded-[3px] border border-y2k-ink bg-y2k-butter" />
                        <span className="h-2.5 w-2.5 rounded-[3px] border border-y2k-ink bg-y2k-pink" />
                      </span>
                    </div>
                    <dl className="space-y-1.5 px-4 py-3 font-y2k-display text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-y2k-muted">blog</dt>
                        <dd className="truncate font-semibold text-y2k-ink">
                          {siteName}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-y2k-muted">platform</dt>
                        <dd className="font-semibold text-y2k-ink">Blogger</dd>
                      </div>
                      {postCount !== undefined && (
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-y2k-muted">posts</dt>
                          <dd className="font-semibold text-y2k-ink">
                            {postCount}
                          </dd>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-y2k-muted">vibe</dt>
                        <dd className="font-semibold text-y2k-ink">Y2K pastel</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="absolute bottom-0 left-2 flex w-52 -rotate-2 items-center gap-3 rounded-2xl border-2 border-y2k-ink bg-gradient-to-br from-y2k-pink-soft to-y2k-lilac-soft p-3.5 shadow-y2k-retro-lg">
                    <PixelHeart className="h-8 w-8 shrink-0 text-y2k-accent" />
                    <p className="font-y2k-display text-sm font-semibold leading-snug text-y2k-ink">
                      Stories saved in one pastel corner.
                    </p>
                  </div>

                  <RetroDisc className="animate-float absolute -left-2 top-6 h-14 w-14" />
                  <PixelSparkle className="animate-twinkle absolute bottom-8 right-3 h-5 w-5 text-white" />
                </div>
              </div>
            </RetroWindow>
          </div>
        </section>

        {featured ? (
          <>
            <section
              id="latest"
              aria-labelledby="featured-heading"
              className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-6 sm:px-6 sm:pt-8"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="pixel-label">
                    <PixelSparkle className="h-3 w-3" />
                    Featured
                  </p>
                  <h2
                    id="featured-heading"
                    className="mt-2 font-y2k-display text-3xl font-bold tracking-tight text-y2k-ink sm:text-4xl"
                  >
                    Latest post
                  </h2>
                </div>
                <p className="sticker-chip" data-tone="lilac">
                  Recently published
                </p>
              </div>
              <PostCard post={featured} featured priority tone="pink" />
            </section>

            {rest.length > 0 && (
              <section
                aria-labelledby="more-posts-heading"
                className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-16"
              >
                <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="pixel-label">
                      <PixelSparkle className="h-3 w-3" />
                      Archive
                    </p>
                    <h2
                      id="more-posts-heading"
                      className="mt-2 font-y2k-display text-3xl font-bold tracking-tight text-y2k-ink sm:text-4xl"
                    >
                      More stories
                    </h2>
                  </div>
                  {postCount !== undefined && (
                    <p className="sticker-chip" data-tone="sky">
                      {postCount} posts in the archive
                    </p>
                  )}
                </div>
                <PostCollection posts={rest} />
              </section>
            )}
          </>
        ) : (
          <section className="mx-auto max-w-6xl px-4 pb-16 pt-2 sm:px-6">
            {configured ? (
              <RetroWindow title="empty.txt" tone="sky">
                <div className="px-6 py-10 text-center sm:px-10">
                  <p className="font-y2k-pixel text-[10px] font-bold uppercase tracking-[0.14em] text-y2k-accent">
                    Nothing here yet
                  </p>
                  <h2 className="mt-3 font-y2k-display text-2xl font-bold text-y2k-ink sm:text-3xl">
                    No posts yet
                  </h2>
                  <p className="mx-auto mt-3 max-w-md leading-7 text-y2k-muted">
                    When you publish your first post on Blogger, it will appear
                    here.
                  </p>
                </div>
              </RetroWindow>
            ) : (
              <RetroWindow title="setup.txt" tone="butter">
                <div className="px-5 py-8 sm:px-10 sm:py-10">
                  <p className="pixel-label">Setup</p>
                  <h2 className="mt-3 font-y2k-display text-3xl font-bold tracking-tight text-y2k-ink">
                    Connect your Blogger blog
                  </h2>
                  <p className="mt-3 max-w-2xl leading-7 text-y2k-muted">
                    Add your Blogger API key and numeric blog ID to the build
                    environment as{" "}
                    <code className="rounded-md border-2 border-y2k-ink bg-y2k-lilac-soft px-1.5 py-0.5 font-mono text-sm text-y2k-ink">
                      BLOGGER_API_KEY
                    </code>{" "}
                    and{" "}
                    <code className="rounded-md border-2 border-y2k-ink bg-y2k-lilac-soft px-1.5 py-0.5 font-mono text-sm text-y2k-ink">
                      BLOGGER_BLOG_ID
                    </code>
                    , then rebuild the site.
                  </p>
                  <pre className="mt-6 overflow-x-auto rounded-xl border-2 border-y2k-ink bg-[#2f1d57] p-4 font-mono text-sm text-[#ffe9fb] shadow-y2k-retro-sm">
                    {`BLOGGER_API_KEY=your_api_key_here
BLOGGER_BLOG_ID=your_blog_id_here`}
                  </pre>
                </div>
              </RetroWindow>
            )}
          </section>
        )}
      </main>
    </Y2kBlogShell>
  );
}
