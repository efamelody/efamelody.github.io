"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PolaroidGallery } from "./polaroid-gallery";
import {
  RetroWindow,
  toneFor,
  type WindowTone,
} from "../../_components/retro-window";
import { PixelSparkle } from "../../_components/y2k-decor";
import {
  cityAnchorId,
  type CountryGroup,
  type GalleryPhoto,
  type TravelStory,
} from "../../_lib/travel-shared";

function StoryCard({ story }: { story: TravelStory }) {
  return (
    <article className="rounded-2xl border-2 border-y2k-ink bg-white/90 p-4 shadow-y2k-retro-xs sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        {(story.visitDateLabel || story.dateLabel) && (
          <time
            dateTime={story.visitedAt ?? story.publishedAt}
            className="sticker-chip"
            data-tone="white"
          >
            {story.visitDateLabel || story.dateLabel}
          </time>
        )}
        <span className="sticker-chip" data-tone="butter">
          {story.readingMinutes} min read
        </span>
        {story.cities.map((city) => (
          <span key={city.slug} className="sticker-chip" data-tone="lilac">
            {city.name}
          </span>
        ))}
        {story.locationName && (
          <span className="sticker-chip" data-tone="mint">
            {story.locationName}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-balance font-y2k-display text-2xl font-bold leading-snug text-y2k-ink">
        <Link
          href={`/blog/${story.id}`}
          className="transition-colors hover:text-y2k-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-y2k-accent"
        >
          {story.title}
        </Link>
      </h3>

      {story.contentHtml ? (
        <div
          className="prose prose-y2k mt-4 max-w-none"
          dangerouslySetInnerHTML={{ __html: story.contentHtml }}
        />
      ) : story.summary ? (
        <p className="mt-3 leading-7 text-y2k-muted">{story.summary}</p>
      ) : (
        <p className="mt-3 leading-7 text-y2k-muted">
          {story.images.length > 0
            ? "Photo stop — the photos are in the polaroids above."
            : "No notes for this stop yet."}
        </p>
      )}

      <footer className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-y2k-ink/30 pt-4">
        <Link
          href={`/blog/${story.id}`}
          className="retro-tab"
          data-tone="butter"
        >
          Full post <span aria-hidden="true">→</span>
        </Link>
        {story.url && (
          <a
            href={story.url}
            target="_blank"
            rel="noopener noreferrer"
            className="retro-tab"
            data-tone="lilac"
          >
            Original <span aria-hidden="true">↗</span>
          </a>
        )}
      </footer>
    </article>
  );
}

interface ScrapbookSectionProps {
  id?: string;
  title: string;
  eyebrow: string;
  windowTitle: string;
  tone: WindowTone;
  photos: GalleryPhoto[];
  posts: TravelStory[];
  note?: string;
}

function ScrapbookSection({
  id,
  title,
  eyebrow,
  windowTitle,
  tone,
  photos,
  posts,
  note,
}: ScrapbookSectionProps) {
  return (
    <section id={id} className="scroll-mt-24">
      <RetroWindow title={windowTitle} tone={tone}>
        <div className="px-4 py-6 sm:px-6 sm:py-7">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="pixel-label">
                <PixelSparkle className="h-3 w-3" />
                {eyebrow}
              </p>
              <h2 className="mt-2 font-y2k-display text-2xl font-bold tracking-tight text-y2k-ink sm:text-3xl">
                {title}
              </h2>
              {note && (
                <p className="mt-2 max-w-xl text-sm leading-6 text-y2k-muted">
                  {note}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="sticker-chip" data-tone="pink">
                {posts.length} {posts.length === 1 ? "story" : "stories"}
              </span>
              <span className="sticker-chip" data-tone="mint">
                {photos.length} {photos.length === 1 ? "photo" : "photos"}
              </span>
            </div>
          </header>

          {photos.length > 0 && (
            <div className="mt-7">
              <PolaroidGallery photos={photos} />
            </div>
          )}

          <div className="mt-7 space-y-5">
            {posts.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </div>
      </RetroWindow>
    </section>
  );
}

export function CountryScrapbook({ country }: { country: CountryGroup }) {
  const [activeCity, setActiveCity] = useState<string>("all");

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;

    const match = country.cities.find(
      (city) => cityAnchorId(city.slug) === hash,
    );
    if (match) setActiveCity(match.slug);
  }, [country.cities]);

  function selectCity(slug: string) {
    setActiveCity(slug);

    const base = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(
      null,
      "",
      slug === "all" ? base : `${base}#${cityAnchorId(slug)}`,
    );
  }

  const visibleCities =
    activeCity === "all"
      ? country.cities
      : country.cities.filter((city) => city.slug === activeCity);
  const showCountryOnly =
    activeCity === "all" && country.countryOnlyPosts.length > 0;

  return (
    <div className="space-y-8">
      {country.cities.length > 0 && (
        <div
          role="group"
          aria-label="Filter stories by city"
          className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-y2k-ink bg-white/75 px-3 py-3 shadow-y2k-retro-xs sm:px-4"
        >
          <span className="pixel-label mr-1">
            <PixelSparkle className="h-3 w-3" />
            Stops
          </span>
          <button
            type="button"
            className="retro-tab"
            data-tone={activeCity === "all" ? "pink" : "sky"}
            aria-pressed={activeCity === "all"}
            onClick={() => selectCity("all")}
          >
            All stops
          </button>
          {country.cities.map((city) => (
            <button
              key={city.slug}
              type="button"
              className="retro-tab"
              data-tone={activeCity === city.slug ? "pink" : "sky"}
              aria-pressed={activeCity === city.slug}
              onClick={() => selectCity(city.slug)}
            >
              {city.name}
              <span aria-hidden="true" className="opacity-70">
                ({city.posts.length})
              </span>
            </button>
          ))}
        </div>
      )}

      {visibleCities.map((city, index) => (
        <ScrapbookSection
          key={city.slug}
          id={cityAnchorId(city.slug)}
          title={city.name}
          eyebrow="City stop"
          windowTitle={`city_${city.slug}.txt`}
          tone={toneFor(city.slug, index)}
          photos={city.photos}
          posts={city.posts}
        />
      ))}

      {showCountryOnly && (
        <ScrapbookSection
          id={`more-from-${country.slug}`}
          title={`More from ${country.name}`}
          eyebrow="Bonus notes"
          windowTitle={`more_${country.slug}.txt`}
          tone={toneFor(country.slug, 2)}
          photos={country.countryOnlyPhotos}
          posts={country.countryOnlyPosts}
          note="Stories tagged with the country but no city yet."
        />
      )}
    </div>
  );
}
