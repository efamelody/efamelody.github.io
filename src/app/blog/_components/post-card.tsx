import Image from "next/image";
import Link from "next/link";
import {
  RetroWindow,
  toneFor,
  type WindowTone,
} from "./retro-window";
import type { PostSummary } from "../_lib/post-utils";

interface PostCardProps {
  post: PostSummary;
  featured?: boolean;
  priority?: boolean;
  tone?: WindowTone;
  index?: number;
}

const CHIP_TONES: WindowTone[] = ["pink", "lilac", "sky", "mint", "butter"];

export function PostCard({
  post,
  featured = false,
  priority = false,
  tone,
  index = 0,
}: PostCardProps) {
  const href = `/blog/${post.id}`;
  const initial = Array.from(post.title)[0]?.toUpperCase() ?? "•";
  const windowTone = tone ?? (featured ? "pink" : toneFor(post.id, index));
  const titlebar = featured
    ? "featured_post.txt"
    : `post_${post.id.slice(-6)}.txt`;

  return (
    <article className="post-card group relative">
      <RetroWindow
        title={titlebar}
        tone={windowTone}
        className="flex h-full flex-col group-hover:shadow-y2k-retro-lg"
        bodyClassName="flex flex-1 flex-col"
      >
        <div
          className={
            featured
              ? "grid gap-6 p-4 sm:p-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-8"
              : "flex flex-1 flex-col p-3.5 sm:p-4"
          }
        >
          <div className="rounded-xl border-2 border-y2k-ink bg-gradient-to-br from-y2k-lilac-soft via-white to-y2k-sky-soft p-2 shadow-y2k-retro-sm">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-y2k-ink/25 bg-white">
              {post.imageUrl ? (
                <Image
                  src={post.imageUrl}
                  alt=""
                  fill
                  priority={priority}
                  sizes={
                    featured
                      ? "(min-width: 1024px) 600px, 100vw"
                      : "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  }
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-full w-full items-center justify-center bg-gradient-to-br from-y2k-pink-soft via-white to-y2k-lilac-soft"
                >
                  <span className="font-y2k-display text-6xl font-bold text-y2k-lilac [text-shadow:2px_2px_0_rgba(58,36,100,0.25)]">
                    {initial}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div
            className={
              featured
                ? "flex flex-col p-1 sm:p-2"
                : "flex flex-1 flex-col px-1 pb-1 pt-4 sm:px-1.5"
            }
          >
            <div className="flex flex-wrap items-center gap-2">
              {post.dateLabel && (
                <time
                  dateTime={post.publishedAt}
                  className="sticker-chip"
                  data-tone="white"
                >
                  {post.dateLabel}
                </time>
              )}
              <span className="sticker-chip" data-tone="butter">
                {post.readingMinutes} min read
              </span>
            </div>

            <h3
              className={`mt-3 font-y2k-display font-bold leading-snug text-y2k-ink ${
                featured ? "text-3xl sm:text-4xl" : "text-2xl"
              }`}
            >
              <Link
                href={href}
                className="stretched-link transition-colors group-hover:text-y2k-accent focus-visible:outline-none"
              >
                {post.title}
              </Link>
            </h3>

            {post.excerpt && (
              <p
                className={`mt-3 text-y2k-muted ${
                  featured
                    ? "text-base leading-7 sm:text-lg sm:leading-8"
                    : "text-sm leading-6"
                }`}
              >
                {post.excerpt}
              </p>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
              {post.labels.map((label, labelIndex) => (
                <span
                  key={label}
                  className="sticker-chip"
                  data-tone={CHIP_TONES[labelIndex % CHIP_TONES.length]}
                >
                  {label}
                </span>
              ))}
              <span
                aria-hidden="true"
                className="ml-auto inline-flex items-center gap-1 font-y2k-pixel text-[10px] font-bold uppercase tracking-wider text-y2k-accent"
              >
                Read <span aria-hidden="true">→</span>
              </span>
            </div>
          </div>
        </div>
      </RetroWindow>
    </article>
  );
}
