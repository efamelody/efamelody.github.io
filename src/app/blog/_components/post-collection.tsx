"use client";

import { useState } from "react";
import { PostCard } from "./post-card";
import { toneFor } from "./retro-window";
import type { PostSummary } from "../_lib/post-utils";

const PAGE_SIZE = 12;

interface PostCollectionProps {
  posts: PostSummary[];
}

export function PostCollection({ posts }: PostCollectionProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visiblePosts = posts.slice(0, visibleCount);
  const hasMore = posts.length > visibleCount;

  if (posts.length === 0) return null;

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-12 lg:grid-cols-3">
        {visiblePosts.map((post, index) => (
          <PostCard
            key={post.id}
            post={post}
            index={index}
            tone={toneFor(post.id, index)}
          />
        ))}
      </div>

      {hasMore && (
        <div className="mt-12 flex flex-col items-center gap-3.5">
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="retro-btn"
            data-tone="pink"
          >
            Load more posts
          </button>
        </div>
      )}
    </div>
  );
}
