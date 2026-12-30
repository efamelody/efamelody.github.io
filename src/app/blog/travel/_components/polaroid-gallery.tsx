"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import type { GalleryPhoto } from "../../_lib/travel-shared";

const TILTS = [-3.2, 2.4, -1.6, 3, -2.4, 1.8, -3.6, 2];
const TAPE_TILTS = [-4, 3, -2.5, 4, -3, 2.5, -4, 3];

export function PolaroidGallery({ photos }: { photos: GalleryPhoto[] }) {
  if (photos.length === 0) return null;

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
      {photos.map((photo, index) => (
        <li
          key={`${photo.storyId}-${photo.url}`}
          className="polaroid group relative"
          style={
            {
              "--tilt": `${TILTS[index % TILTS.length]}deg`,
              "--tape-tilt": `${TAPE_TILTS[index % TAPE_TILTS.length]}deg`,
            } as CSSProperties
          }
        >
          <span aria-hidden="true" className="polaroid-tape" />
          <figure className="flex h-full flex-col rounded-[0.45rem] border-2 border-y2k-ink bg-white p-2.5 pb-3 shadow-y2k-retro-sm transition-shadow duration-200 group-hover:shadow-y2k-retro">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[0.25rem] border border-y2k-ink/20 bg-y2k-lilac-soft">
              <Image
                src={photo.url}
                alt={photo.alt || photo.caption}
                fill
                sizes="(min-width: 1024px) 260px, (min-width: 640px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2.5 min-w-0">
              <p
                className="line-clamp-2 break-words font-y2k-display text-sm font-semibold leading-snug text-y2k-ink"
                title={photo.caption}
              >
                {photo.caption}
              </p>
              <p className="mt-0.5 font-y2k-pixel text-[9px] uppercase tracking-[0.12em] text-y2k-muted">
                {photo.dateLabel}
              </p>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
