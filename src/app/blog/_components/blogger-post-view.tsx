import Image from "next/image";
import Link from "next/link";
import { RetroWindow } from "./retro-window";
import { Y2kBlogShell } from "./y2k-blog-shell";
import type { BloggerPost } from "../_lib/blogger";
import {
  decodeHtmlEntities,
  formatPostDate,
  getReadingMinutes,
  normalizeImageUrl,
} from "../_lib/post-utils";

const LABEL_TONES = ["pink", "mint", "sky", "butter", "lilac"];

export function BloggerPostView({ post }: { post: BloggerPost }) {
  const title = decodeHtmlEntities(post.title?.trim() ?? "") || "Untitled";
  const authorName = decodeHtmlEntities(post.author?.displayName ?? "");
  const authorImage = normalizeImageUrl(post.author?.image?.url ?? "");
  const labels = post.labels ?? [];
  const readingMinutes = getReadingMinutes(post.content ?? "");
  const publishedLabel = formatPostDate(post.published);
  const updatedLabel = formatPostDate(post.updated);
  const wasUpdated = Boolean(updatedLabel) && updatedLabel !== publishedLabel;

  return (
    <Y2kBlogShell>
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-10">
          <Link href="/blog" className="retro-tab" data-tone="butter">
            <span aria-hidden="true">←</span> All posts
          </Link>
        </div>

        <article className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
          <RetroWindow title={`post_${post.id.slice(-6)}.txt`} tone="lilac">
            <div className="px-5 py-7 sm:px-8 sm:py-9">
              <header>
                {labels.length > 0 && (
                  <div className="mb-5 flex flex-wrap gap-2">
                    {labels.map((label, labelIndex) => (
                      <span
                        key={label}
                        className="sticker-chip"
                        data-tone={
                          LABEL_TONES[labelIndex % LABEL_TONES.length]
                        }
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                )}

                <h1 className="text-balance font-y2k-display text-3xl font-bold leading-[1.08] tracking-tight text-y2k-ink sm:text-5xl">
                  {title}
                </h1>

                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border-2 border-y2k-ink bg-white/85 px-4 py-3 shadow-y2k-retro-xs">
                  {authorName && (
                    <div className="flex items-center gap-3">
                      {authorImage ? (
                        <Image
                          src={authorImage}
                          alt=""
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-full border-2 border-y2k-ink object-cover shadow-y2k-retro-xs"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-y2k-ink bg-y2k-pink-soft font-y2k-display text-base font-bold text-y2k-ink"
                        >
                          {Array.from(authorName)[0]?.toUpperCase()}
                        </span>
                      )}
                      <span className="font-y2k-display text-base font-semibold text-y2k-ink">
                        {authorName}
                      </span>
                    </div>
                  )}

                  <div className="ml-auto flex flex-wrap items-center gap-2">
                    {publishedLabel && (
                      <time
                        dateTime={post.published}
                        className="sticker-chip"
                        data-tone="white"
                      >
                        {publishedLabel}
                      </time>
                    )}
                    <span className="sticker-chip" data-tone="butter">
                      {readingMinutes} min read
                    </span>
                  </div>
                </div>

                {wasUpdated && (
                  <p className="mt-3 font-y2k-pixel text-[9px] font-bold uppercase tracking-[0.12em] text-y2k-muted">
                    Updated {updatedLabel}
                  </p>
                )}
              </header>

              <div
                className="prose prose-y2k mt-8 max-w-none"
                dangerouslySetInnerHTML={{ __html: post.content ?? "" }}
              />

              <footer className="mt-12 border-t-2 border-dashed border-y2k-ink/40 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="font-y2k-display text-lg font-semibold text-y2k-ink">
                    Thanks for reading.
                  </p>
                  {post.url && (
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="retro-btn"
                      data-tone="pink"
                    >
                      View original on Blogger{" "}
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </footer>
            </div>
          </RetroWindow>
        </article>
      </main>
    </Y2kBlogShell>
  );
}
