import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MarqueeTicker } from "../_components/marquee-ticker";
import { RetroWindow, type WindowTone } from "../_components/retro-window";
import {
  PixelHeart,
  PixelSparkle,
  RetroDisc,
} from "../_components/y2k-decor";
import { Y2kBlogShell } from "../_components/y2k-blog-shell";
import { getBlogInfo, isBloggerConfigured } from "../_lib/blogger";
import { getTravelData } from "../_lib/travel";
import {
  travelCountryHref,
  type CountryGroup,
} from "../_lib/travel-shared";
import { TravelGlobe } from "./_components/travel-globe";

const FALLBACK_SITE_NAME = "My Blog";
const PAGE_TITLE = "Travel scrapbook";
const PAGE_DESCRIPTION =
  "Places I've been, pinned on a pastel globe — city stops, polaroids, and stories from the road.";

const CARD_TONES: WindowTone[] = ["pink", "lilac", "sky", "mint", "butter"];

export async function generateMetadata(): Promise<Metadata> {
  const blog = await getBlogInfo();
  const siteName = blog?.name?.trim() || FALLBACK_SITE_NAME;
  const title = `${PAGE_TITLE} | ${siteName}`;

  return {
    title,
    description: PAGE_DESCRIPTION,
    alternates: { canonical: "/blog/travel" },
    openGraph: {
      type: "website",
      siteName,
      title,
      description: PAGE_DESCRIPTION,
      url: "/blog/travel",
    },
    twitter: {
      card: "summary",
      title,
      description: PAGE_DESCRIPTION,
    },
  };
}

function CountryStampCard({
  country,
  index,
}: {
  country: CountryGroup;
  index: number;
}) {
  const initial = Array.from(country.name)[0]?.toUpperCase() ?? "•";

  return (
    <article className="post-card group relative">
      <RetroWindow
        title={`stamp_${country.slug}.txt`}
        tone={CARD_TONES[index % CARD_TONES.length]}
        className="flex h-full flex-col group-hover:shadow-y2k-retro-lg"
        bodyClassName="flex flex-1 flex-col"
      >
        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border-2 border-y2k-ink bg-gradient-to-br from-y2k-pink-soft via-white to-y2k-lilac-soft p-2 shadow-y2k-retro-sm">
            <div className="relative h-full w-full overflow-hidden rounded-lg border border-y2k-ink/25 bg-white">
              {country.coverImageUrl ? (
                <Image
                  src={country.coverImageUrl}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-full w-full items-center justify-center bg-gradient-to-br from-y2k-pink-soft via-white to-y2k-lilac-soft"
                >
                  <span className="font-y2k-display text-5xl font-bold text-y2k-lilac [text-shadow:2px_2px_0_rgba(58,36,100,0.25)]">
                    {initial}
                  </span>
                </div>
              )}
            </div>
            {country.dateRangeLabel && (
              <span
                className="sticker-chip absolute left-4 top-4"
                data-tone="white"
              >
                {country.dateRangeLabel}
              </span>
            )}
          </div>

          <h3 className="mt-4 font-y2k-display text-2xl font-bold leading-snug text-y2k-ink">
            <Link
              href={travelCountryHref(country.slug)}
              className="stretched-link transition-colors group-hover:text-y2k-accent focus-visible:outline-none"
            >
              {country.name}
            </Link>
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="sticker-chip" data-tone="pink">
              {country.postCount}{" "}
              {country.postCount === 1 ? "story" : "stories"}
            </span>
            {country.photoCount > 0 && (
              <span className="sticker-chip" data-tone="mint">
                {country.photoCount}{" "}
                {country.photoCount === 1 ? "photo" : "photos"}
              </span>
            )}
          </div>

          {country.cities.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {country.cities.slice(0, 5).map((city) => (
                <li
                  key={city.slug}
                  className="rounded-full border border-y2k-ink/40 bg-y2k-lilac-soft/70 px-2 py-0.5 font-y2k-pixel text-[9px] uppercase tracking-[0.06em] text-y2k-ink"
                >
                  {city.name}
                </li>
              ))}
              {country.cities.length > 5 && (
                <li className="px-1 py-0.5 font-y2k-pixel text-[9px] uppercase tracking-[0.06em] text-y2k-muted">
                  +{country.cities.length - 5} more
                </li>
              )}
            </ul>
          )}

          <span
            aria-hidden="true"
            className="mt-auto inline-flex items-center gap-1 pt-5 font-y2k-pixel text-[10px] font-bold uppercase tracking-wider text-y2k-accent"
          >
            Open scrapbook <span aria-hidden="true">→</span>
          </span>
        </div>
      </RetroWindow>
    </article>
  );
}

export default async function TravelPage() {
  const [blog, travel] = await Promise.all([getBlogInfo(), getTravelData()]);
  const siteName = blog?.name?.trim() || FALLBACK_SITE_NAME;
  const configured = isBloggerConfigured();
  const { countries, globe, stories } = travel;

  const cityCount = countries.reduce((sum, country) => sum + country.cityCount, 0);
  const photoCount = countries.reduce((sum, country) => sum + country.photoCount, 0);
  const storyCount = stories.length;
  const hasTravel = countries.length > 0;

  return (
    <Y2kBlogShell>
      <main className="flex-1">
        <MarqueeTicker
          siteName={siteName}
          tagline="Passport stamps, polaroids & postcards"
          postCount={storyCount > 0 ? storyCount : undefined}
        />

        <section className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-10">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Link href="/blog" className="retro-tab" data-tone="butter">
              <span aria-hidden="true">←</span> All posts
            </Link>
            <Link href="/" className="retro-tab" data-tone="lilac">
              Portfolio
            </Link>
          </div>

          <div className="relative">
            <PixelSparkle className="animate-twinkle absolute -right-1 -top-4 h-6 w-6 text-y2k-accent sm:h-8 sm:w-8" />

            <RetroWindow title="travel_log.exe" tone="sky">
              <div className="relative overflow-hidden px-5 py-8 sm:px-8 sm:py-10">
                <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                  <div>
                    <p className="pixel-label">
                      <PixelSparkle className="h-3 w-3" />
                      Passport mode
                    </p>
                    <h1 className="mt-4 text-balance font-y2k-display text-4xl font-bold leading-[1.02] tracking-tight text-y2k-ink sm:text-5xl lg:text-6xl">
                      Travel scrapbook
                    </h1>
                    <p className="mt-5 max-w-xl text-base leading-7 text-y2k-muted sm:text-lg sm:leading-8">
                      Places I&rsquo;ve been, pinned on a little spinning globe.
                      Spin it, pick a glowing country, and flip through the
                      polaroids and notes I brought home.
                    </p>

                    {hasTravel && (
                      <div className="mt-7 flex flex-wrap gap-2">
                        <span className="sticker-chip" data-tone="pink">
                          {countries.length}{" "}
                          {countries.length === 1 ? "country" : "countries"}
                        </span>
                        <span className="sticker-chip" data-tone="lilac">
                          {cityCount} {cityCount === 1 ? "city" : "cities"}
                        </span>
                        <span className="sticker-chip" data-tone="mint">
                          {storyCount}{" "}
                          {storyCount === 1 ? "story" : "stories"}
                        </span>
                        <span className="sticker-chip" data-tone="butter">
                          {photoCount}{" "}
                          {photoCount === 1 ? "photo" : "photos"}
                        </span>
                      </div>
                    )}
                  </div>

                  {hasTravel && (
                    <div
                      aria-hidden="true"
                      className="relative hidden min-h-[320px] lg:block"
                    >
                      <div className="absolute right-0 top-0 w-64 rotate-2 rounded-2xl border-2 border-y2k-ink bg-white shadow-y2k-retro">
                        <div className="flex items-center justify-between gap-2 rounded-t-[0.85rem] border-b-2 border-y2k-ink bg-gradient-to-b from-y2k-butter-soft to-y2k-butter px-3 py-2 font-y2k-pixel text-[9px] font-bold uppercase tracking-[0.1em] text-y2k-ink">
                          <span>passport_stamps.log</span>
                          <span className="h-2.5 w-2.5 rounded-[3px] border border-y2k-ink bg-y2k-pink" />
                        </div>
                        <ul className="space-y-1.5 px-4 py-3 font-y2k-display text-sm font-semibold text-y2k-ink">
                          {countries.slice(0, 4).map((country) => (
                            <li
                              key={country.slug}
                              className="flex items-center justify-between gap-3"
                            >
                              <span className="truncate">{country.name}</span>
                              <span className="shrink-0 font-y2k-pixel text-[9px] uppercase tracking-[0.08em] text-y2k-muted">
                                {country.cityCount}{" "}
                                {country.cityCount === 1 ? "city" : "cities"}
                              </span>
                            </li>
                          ))}
                          {countries.length > 4 && (
                            <li className="font-y2k-pixel text-[9px] uppercase tracking-[0.08em] text-y2k-muted">
                              +{countries.length - 4} more…
                            </li>
                          )}
                        </ul>
                      </div>

                      <div className="absolute bottom-0 left-0 flex w-56 -rotate-2 items-center gap-3 rounded-2xl border-2 border-y2k-ink bg-gradient-to-br from-y2k-pink-soft to-y2k-lilac-soft p-3.5 shadow-y2k-retro-lg">
                        <PixelHeart className="h-8 w-8 shrink-0 text-y2k-accent" />
                        <p className="font-y2k-display text-sm font-semibold leading-snug text-y2k-ink">
                          A stamp for every city stop.
                        </p>
                      </div>

                      <RetroDisc className="animate-float absolute left-2 top-3 h-14 w-14" />
                    </div>
                  )}
                </div>
              </div>
            </RetroWindow>
          </div>
        </section>

        {hasTravel ? (
          <>
            <section
              aria-labelledby="globe-heading"
              className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6"
            >
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="pixel-label">
                    <PixelSparkle className="h-3 w-3" />
                    The map
                  </p>
                  <h2
                    id="globe-heading"
                    className="mt-2 font-y2k-display text-3xl font-bold tracking-tight text-y2k-ink sm:text-4xl"
                  >
                    Spin the globe
                  </h2>
                </div>
                <p className="sticker-chip" data-tone="lilac">
                  Drag · scroll · click a pin
                </p>
              </div>

              <RetroWindow title="globe_3d.exe" tone="lilac">
                <div className="relative overflow-hidden bg-gradient-to-b from-y2k-sky-soft/70 via-white to-y2k-pink-soft/70">
                  <TravelGlobe data={globe} />
                  <div className="pointer-events-none absolute left-3 top-3 hidden sm:block">
                    <span className="sticker-chip" data-tone="white">
                      Glowing country = visited
                    </span>
                  </div>
                </div>
              </RetroWindow>

              <p className="mt-3 text-center font-y2k-pixel text-[10px] uppercase tracking-[0.1em] text-y2k-muted">
                Click a glowing country or a city pin to open its scrapbook
                spread
              </p>
            </section>

            <section
              aria-labelledby="stamps-heading"
              className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-16"
            >
              <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="pixel-label">
                    <PixelSparkle className="h-3 w-3" />
                    Passport stamps
                  </p>
                  <h2
                    id="stamps-heading"
                    className="mt-2 font-y2k-display text-3xl font-bold tracking-tight text-y2k-ink sm:text-4xl"
                  >
                    Places I&rsquo;ve been
                  </h2>
                </div>
                <p className="sticker-chip" data-tone="pink">
                  {countries.length}{" "}
                  {countries.length === 1 ? "country" : "countries"} logged
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {countries.map((country, index) => (
                  <CountryStampCard
                    key={country.slug}
                    country={country}
                    index={index}
                  />
                ))}
              </div>
            </section>
          </>
        ) : (
          <section className="mx-auto max-w-6xl px-4 pb-16 pt-2 sm:px-6">
            {configured ? (
              <RetroWindow title="empty_passport.txt" tone="mint">
                <div className="px-6 py-10 text-center sm:px-10">
                  <p className="font-y2k-pixel text-[10px] font-bold uppercase tracking-[0.14em] text-y2k-accent">
                    No stamps yet
                  </p>
                  <h2 className="mt-3 font-y2k-display text-2xl font-bold text-y2k-ink sm:text-3xl">
                    The passport is still blank
                  </h2>
                  <p className="mx-auto mt-3 max-w-lg leading-7 text-y2k-muted">
                    Add a{" "}
                    <code className="rounded-md border-2 border-y2k-ink bg-y2k-lilac-soft px-1.5 py-0.5 font-mono text-sm text-y2k-ink">
                      country:Malaysia
                    </code>{" "}
                    label (and optionally{" "}
                    <code className="rounded-md border-2 border-y2k-ink bg-y2k-lilac-soft px-1.5 py-0.5 font-mono text-sm text-y2k-ink">
                      city:Kuala Lumpur
                    </code>
                    ) to a Blogger post and rebuild the site — it will appear
                    here as a stamp on the globe.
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
                    Travel posts are read from Blogger at build time. Add{" "}
                    <code className="rounded-md border-2 border-y2k-ink bg-y2k-lilac-soft px-1.5 py-0.5 font-mono text-sm text-y2k-ink">
                      BLOGGER_API_KEY
                    </code>{" "}
                    and{" "}
                    <code className="rounded-md border-2 border-y2k-ink bg-y2k-lilac-soft px-1.5 py-0.5 font-mono text-sm text-y2k-ink">
                      BLOGGER_BLOG_ID
                    </code>{" "}
                    to the build environment, then rebuild the site.
                  </p>
                </div>
              </RetroWindow>
            )}
          </section>
        )}
      </main>
    </Y2kBlogShell>
  );
}
