"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { GlobeData } from "../../_lib/travel-shared";

const GlobeScene = dynamic(() => import("./globe-scene"), {
  ssr: false,
  loading: () => <GlobePlaceholder label="Loading globe…" />,
});

function GlobePlaceholder({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div aria-hidden="true" className="relative h-24 w-24">
        <span className="animate-globe-spin absolute inset-0 rounded-full border-2 border-dashed border-y2k-ink/45" />
        <span className="absolute inset-3 rounded-full border-2 border-y2k-ink bg-gradient-to-br from-y2k-pink-soft via-white to-y2k-lilac-soft shadow-y2k-retro-xs" />
        <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-y2k-ink bg-y2k-accent" />
      </div>
      <p className="font-y2k-pixel text-[10px] font-bold uppercase tracking-[0.12em] text-y2k-ink">
        {label}
      </p>
    </div>
  );
}

function supportsWebGl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGL2RenderingContext && canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

export function TravelGlobe({
  data,
  className = "",
}: {
  data: GlobeData;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "mount" | "unsupported">(
    "idle",
  );

  useEffect(() => {
    if (!supportsWebGl()) {
      setStatus("unsupported");
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setStatus("mount");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStatus("mount");
          observer.disconnect();
        }
      },
      { rootMargin: "260px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${className || "h-[340px] sm:h-[440px] lg:h-[520px]"}`}
    >
      {status === "mount" && <GlobeScene data={data} />}

      {status === "idle" && (
        <GlobePlaceholder label="Preparing the globe…" />
      )}

      {status === "unsupported" && (
        <div className="flex h-full w-full items-center justify-center px-6 text-center">
          <div className="max-w-sm rounded-2xl border-2 border-y2k-ink bg-white/90 px-5 py-5 shadow-y2k-retro-sm">
            <p className="pixel-label justify-center">3D unavailable</p>
            <p className="mt-2 font-y2k-display text-lg font-bold text-y2k-ink">
              This browser can&rsquo;t show the globe
            </p>
            <p className="mt-2 text-sm leading-6 text-y2k-muted">
              No WebGL 2 here — no problem. Every place is still listed below
              as a passport stamp.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
