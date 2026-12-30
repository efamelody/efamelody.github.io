import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RetroWindow } from "../../_components/retro-window";
import { PixelSparkle } from "../../_components/y2k-decor";
import { Y2kBlogShell } from "../../_components/y2k-blog-shell";
import { getBlogInfo } from "../../_lib/blogger";
import { getTravelData } from "../../_lib/travel";
import { travelCountryHref } from "../../_lib/travel-shared";
import { CountryScrapbook } from "../_components/country-scrapbook";

const FALLBACK_SITE_NAME = "My Blog";

export async function generateStaticParams() {
  const { countries } = await getTravelData();
  if (countries.length === 0) return [{ country: "_" }];
  return countries.map((country) => ({ country: country.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { country: string };
}): Promise<Metadata> {
  const [{ countries }, blog] = await Promise.all([
    getTravelData(),
    getBlogInfo(),
  ]);
  const country = countries.find((entry) => entry.slug === params.country);

  if (!country) {
    return { title: "Country not found" };
  }

  const siteName = blog?.name?.trim() || FALLBACK_SITE_NAME;
  const title = `${country.name} · Travel scrapbook`;
  const cities =
    country.cityCount > 0
      ? `${country.cityCount} ${country.cityCount === 1 ? "city" : "cities"} · `
      : "";
  const description = `${cities}${country.postCount} ${
    country.postCount === 1 ? "story" : "stories"
  } from ${country.name} — polaroids, notes, and city stops.`;
  const image = country.coverImageUrl;

  return {
    title: `${title} | ${siteName}`,
    description,
    alternates: { canonical: `/blog/travel/${country.slug}` },
    openGraph: {
      type: "article",
      siteName,
      title,
      description,
      url: `/blog/travel/${country.slug}`,
      ...(image ? { images: [{ url: image, alt: country.name }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function TravelCountryPage({
  params,
}: {
  params: { country: string };
}) {
  const { countries } = await getTravelData();
  const index = countries.findIndex((entry) => entry.slug === params.country);
  const country = countries[index];

  if (!country) notFound();

  const previous =
    countries.length > 1
      ? countries[(index - 1 + countries.length) % countries.length]
      : null;
  const next =
    countries.length > 1 ? countries[(index + 1) % countries.length] : null;

  return (
    <Y2kBlogShell>
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/blog/travel" className="retro-tab" data-tone="butter">
              <span aria-hidden="true">←</span> All travels
            </Link>
            <Link href="/blog" className="retro-tab" data-tone="lilac">
              Blog home
            </Link>
          </div>
        </div>

        <section className="mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8">
          <RetroWindow title={`passport_${country.slug}.txt`} tone="sky">
            <div className="grid gap-6 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <p className="pixel-label">
                  <PixelSparkle className="h-3 w-3" />
                  Passport spread
                </p>
                <h1 className="mt-3 text-balance font-y2k-display text-4xl font-bold leading-[1.04] tracking-tight text-y2k-ink sm:text-5xl">
                  {country.name}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {country.dateRangeLabel && (
                    <span className="sticker-chip" data-tone="white">
                      {country.dateRangeLabel}
                    </span>
                  )}
                  <span className="sticker-chip" data-tone="pink">
                    {country.postCount}{" "}
                    {country.postCount === 1 ? "story" : "stories"}
                  </span>
                  {country.cityCount > 0 && (
                    <span className="sticker-chip" data-tone="lilac">
                      {country.cityCount}{" "}
                      {country.cityCount === 1 ? "city stop" : "city stops"}
                    </span>
                  )}
                  {country.photoCount > 0 && (
                    <span className="sticker-chip" data-tone="mint">
                      {country.photoCount}{" "}
                      {country.photoCount === 1 ? "photo" : "photos"}
                    </span>
                  )}
                </div>

                <p className="mt-5 max-w-xl leading-7 text-y2k-muted">
                  A spread from the travel scrapbook — polaroids first, then
                  the stories. Use the city tabs to flip between stops.
                </p>
              </div>

              {country.coverImageUrl && (
                <div className="relative mx-auto w-full max-w-sm rotate-1 rounded-xl border-2 border-y2k-ink bg-white p-2.5 shadow-y2k-retro sm:max-w-md lg:ml-auto">
                  <span
                    aria-hidden="true"
                    className="absolute -top-3 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-2 border border-y2k-ink/40 bg-y2k-butter/80"
                  />
                  <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-y2k-ink/25 bg-y2k-lilac-soft">
                    <Image
                      src={country.coverImageUrl}
                      alt=""
                      fill
                      priority
                      sizes="(min-width: 1024px) 420px, 100vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </RetroWindow>
        </section>

        <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <CountryScrapbook country={country} />
        </div>

        {previous && next && (
          <nav
            aria-label="More destinations"
            className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href={travelCountryHref(previous.slug)}
                className="retro-tab"
                data-tone="lilac"
              >
                <span aria-hidden="true">←</span> {previous.name}
              </Link>
              <Link href="/blog/travel" className="retro-tab" data-tone="sky">
                Globe
              </Link>
              <Link
                href={travelCountryHref(next.slug)}
                className="retro-tab"
                data-tone="pink"
              >
                {next.name} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </nav>
        )}
      </main>
    </Y2kBlogShell>
  );
}
