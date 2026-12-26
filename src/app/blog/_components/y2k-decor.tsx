interface DecorProps {
  className?: string;
}

const CLOUD_ROWS: Array<[number, number]> = [
  [5, 4],
  [4, 7],
  [3, 10],
  [2, 12],
  [1, 14],
  [0, 16],
  [0, 16],
  [1, 14],
  [3, 10],
];

const SPARKLE_ROWS: Array<[number, number]> = [
  [3, 1],
  [2, 3],
  [1, 5],
  [0, 7],
  [1, 5],
  [2, 3],
  [3, 1],
];

const HEART_ROWS: Array<Array<[number, number]>> = [
  [
    [1, 2],
    [4, 2],
  ],
  [[0, 7]],
  [[0, 7]],
  [[1, 5]],
  [[2, 3]],
  [[3, 1]],
];

export function PixelCloud({ className }: DecorProps) {
  return (
    <svg
      viewBox="0 0 16 9"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={className}
    >
      {CLOUD_ROWS.map(([x, width], y) => (
        <rect
          key={y}
          x={x}
          y={y}
          width={width}
          height={1}
          fill={y >= 7 ? "#d9c7ff" : "#ffffff"}
        />
      ))}
    </svg>
  );
}

export function PixelSparkle({ className }: DecorProps) {
  return (
    <svg
      viewBox="0 0 7 7"
      aria-hidden="true"
      shapeRendering="crispEdges"
      fill="currentColor"
      className={className}
    >
      {SPARKLE_ROWS.map(([x, width], y) => (
        <rect key={y} x={x} y={y} width={width} height={1} />
      ))}
    </svg>
  );
}

export function PixelHeart({ className }: DecorProps) {
  return (
    <svg
      viewBox="0 0 7 6"
      aria-hidden="true"
      shapeRendering="crispEdges"
      fill="currentColor"
      className={className}
    >
      {HEART_ROWS.map((rects, y) =>
        rects.map(([x, width]) => (
          <rect key={`${y}-${x}`} x={x} y={y} width={width} height={1} />
        )),
      )}
    </svg>
  );
}

export function PixelFolder({ className }: DecorProps) {
  return (
    <svg
      viewBox="0 0 12 10"
      aria-hidden="true"
      shapeRendering="crispEdges"
      fill="currentColor"
      className={className}
    >
      <rect x="0" y="0" width="5" height="2" />
      <rect x="1" y="1" width="5" height="1" />
      <rect x="0" y="2" width="12" height="8" />
      <rect x="1" y="3" width="10" height="6" fill="#ffffff" opacity="0.32" />
      <rect x="2" y="4" width="4" height="1" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

export function RetroDisc({ className }: DecorProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <circle
        cx="32"
        cy="32"
        r="30"
        fill="#d9c7ff"
        stroke="#3a2464"
        strokeWidth="3"
      />
      <circle
        cx="32"
        cy="32"
        r="22"
        fill="#f3ecff"
        stroke="#3a2464"
        strokeWidth="2"
        opacity="0.7"
      />
      <path d="M32 10a22 22 0 0 1 18.3 9.9L32 32Z" fill="#8fd6ff" opacity="0.85" />
      <path d="M32 54a22 22 0 0 1-17.9-9.4L32 32Z" fill="#ff92d0" opacity="0.85" />
      <path d="M32 10a22 22 0 0 0-18.3 9.9L32 32Z" fill="#ffe58a" opacity="0.9" />
      <circle
        cx="32"
        cy="32"
        r="7"
        fill="#ffffff"
        stroke="#3a2464"
        strokeWidth="2.5"
      />
      <path
        d="M18 17c4-3 9-5 14-5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

export function Y2kBackdrop() {
  return (
    <div aria-hidden="true" className="y2k-backdrop">
      <PixelCloud className="absolute left-[3%] top-[9%] w-24 opacity-90 sm:w-36" />
      <PixelCloud className="absolute right-[5%] top-[24%] hidden w-28 opacity-80 md:block lg:w-40" />
      <PixelCloud className="absolute bottom-[10%] left-[6%] hidden w-24 opacity-70 lg:block" />
      <PixelCloud className="absolute right-[22%] top-[4%] hidden w-16 opacity-80 lg:block" />
      <PixelSparkle className="animate-twinkle absolute right-[10%] top-[5%] w-5 text-white sm:w-7" />
      <PixelSparkle className="animate-twinkle-slow absolute left-[18%] top-[26%] hidden w-4 text-y2k-butter md:block" />
      <PixelSparkle className="animate-twinkle absolute bottom-[22%] right-[8%] hidden w-4 text-white md:block" />
      <PixelHeart className="animate-float-slow absolute bottom-[16%] right-[12%] hidden w-5 rotate-12 text-y2k-pink md:block" />
    </div>
  );
}
