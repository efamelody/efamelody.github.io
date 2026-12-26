import { PixelSparkle } from "./y2k-decor";

interface MarqueeTickerProps {
  siteName: string;
  tagline: string;
  postCount?: number;
}

export function MarqueeTicker({
  siteName,
  tagline,
  postCount,
}: MarqueeTickerProps) {
  const items = [
    siteName,
    tagline,
    typeof postCount === "number"
      ? `${postCount} posts in the archive`
      : "Fresh stories from Blogger",
    "Pastel pixels & quiet stories",
    "Best viewed at 1024×768",
  ];
  const loop = [...items, ...items];

  return (
    <div aria-hidden="true" className="marquee">
      <div className="marquee-track">
        {["primary", "clone"].map((copy) => (
          <div key={copy} className="marquee-group" data-copy={copy}>
            {loop.map((item, index) => (
              <span key={`${copy}-${index}`} className="marquee-item">
                <PixelSparkle className="h-2.5 w-2.5 shrink-0 text-y2k-accent" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
