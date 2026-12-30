import Link from "next/link";
import { getBlogInfo } from "../_lib/blogger";

export async function SiteHeader() {
  const blog = await getBlogInfo();
  const siteName = blog?.name?.trim() || "My Blog";
  const initial = Array.from(siteName)[0]?.toUpperCase() ?? "B";
  const originalSiteUrl = blog?.url?.trim();

  return (
    <header className="sticky top-0 z-40 border-b-2 border-y2k-ink bg-y2k-surface/90 shadow-[0_3px_0_0_rgba(58,36,100,0.14)] backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:min-h-16 sm:gap-6 sm:px-6 sm:py-2">
        <Link
          href="/blog"
          className="group flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-y2k-accent"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.65rem] border-2 border-y2k-ink bg-gradient-to-br from-y2k-pink-soft via-y2k-pink to-y2k-lilac font-y2k-display text-xl font-bold leading-none text-y2k-ink shadow-y2k-retro-sm transition-transform group-hover:-rotate-6"
          >
            {initial}
          </span>
          <span className="truncate font-y2k-display text-base font-bold leading-none text-y2k-ink sm:text-xl">
            {siteName}
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2"
        >
          <Link href="/blog" className="retro-tab" data-tone="pink">
            Home
          </Link>
          <Link href="/blog/travel" className="retro-tab" data-tone="sky">
            Travel
          </Link>
          <Link href="/" className="retro-tab" data-tone="lilac">
            <span aria-hidden="true">←</span> Portfolio
          </Link>
          {originalSiteUrl && (
            <a
              href={originalSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-tab"
              data-tone="butter"
            >
              Original <span aria-hidden="true">↗</span>
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
