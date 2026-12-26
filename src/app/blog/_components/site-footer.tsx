import { TaskbarClock } from "./taskbar-clock";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-2 border-y2k-ink bg-y2k-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="status-badge">
            <span aria-hidden="true" className="status-dot" />
            online
          </span>
          <span className="sticker-chip" data-tone="lilac">
            Best viewed at 1024×768
          </span>
          <span className="sticker-chip" data-tone="butter">
            No pop-ups, just posts
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-y2k-display text-base font-semibold text-y2k-ink">
            Published with Blogger · Built with Next.js
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <TaskbarClock />
            <a href="#top" className="retro-tab" data-tone="mint">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
