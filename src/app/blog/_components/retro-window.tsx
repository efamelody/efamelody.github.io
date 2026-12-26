import type { ReactNode } from "react";

export type WindowTone = "pink" | "lilac" | "sky" | "mint" | "butter";

const TONES: WindowTone[] = ["pink", "lilac", "sky", "mint", "butter"];

export function toneFor(seed: string, offset = 0): WindowTone {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return TONES[(hash + offset) % TONES.length];
}

interface RetroWindowProps {
  title: string;
  tone?: WindowTone;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

function WindowGlyph({ kind }: { kind: "min" | "max" | "close" }) {
  if (kind === "min") {
    return (
      <svg viewBox="0 0 8 8" className="h-2 w-2" aria-hidden="true">
        <path d="M1.5 4h5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }

  if (kind === "max") {
    return (
      <svg viewBox="0 0 8 8" className="h-2 w-2" aria-hidden="true">
        <rect
          x="1.4"
          y="1.4"
          width="5.2"
          height="5.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 8 8" className="h-2 w-2" aria-hidden="true">
      <path
        d="M1.6 1.6l4.8 4.8M6.4 1.6L1.6 6.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function RetroWindow({
  title,
  tone = "pink",
  children,
  className = "",
  bodyClassName = "",
}: RetroWindowProps) {
  return (
    <div className={`retro-window ${className}`.trim()} data-tone={tone}>
      <div className="retro-titlebar">
        <span className="retro-title-dot" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate font-y2k-pixel text-[10px] font-bold uppercase tracking-[0.1em] text-y2k-ink">
          {title}
        </span>
        <span className="retro-window-buttons" aria-hidden="true">
          <span className="retro-win-btn bg-y2k-butter">
            <WindowGlyph kind="min" />
          </span>
          <span className="retro-win-btn bg-y2k-mint">
            <WindowGlyph kind="max" />
          </span>
          <span className="retro-win-btn bg-y2k-pink">
            <WindowGlyph kind="close" />
          </span>
        </span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
