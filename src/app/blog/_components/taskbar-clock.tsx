"use client";

import { useEffect, useState } from "react";

function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TaskbarClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-y2k-ink bg-white px-2.5 py-1.5 font-y2k-pixel text-[10px] font-bold uppercase leading-none tracking-wider text-y2k-ink shadow-y2k-retro-xs">
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="h-3 w-3 text-y2k-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <circle cx="6" cy="6" r="4.2" />
        <path d="M6 3.6V6l1.6 1" strokeLinecap="round" />
      </svg>
      <span className="sr-only">Local time: </span>
      <time dateTime={now ? now.toISOString() : undefined}>
        {now ? formatTime(now) : "--:--"}
      </time>
    </span>
  );
}
