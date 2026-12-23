const W = 240;
const H = 36;
const PAD_Y = 2;

/** Contributions per day as a filled line. Fills its parent; the caller captions it. */
export function ActivitySpark({ daily }: { daily: number[] }) {
  const max = Math.max(1, ...daily);
  const x = (i: number) => (i / Math.max(1, daily.length - 1)) * W;
  const y = (n: number) => H - PAD_Y - (n / max) * (H - PAD_Y * 2);
  const line = daily.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden
      className="block w-full h-full overflow-visible text-accent"
    >
      <defs>
        <linearGradient id="o3-spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity={0.32} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <path d={`${line}L${W} ${H}L0 ${H}Z`} fill="url(#o3-spark)" />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
