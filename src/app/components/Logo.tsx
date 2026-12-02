/**
 * "S." monogram: a single-stroke S with the amber signal dot. Inline SVG so it
 * stays crisp at any size and picks up the theme colours. Keep in sync with
 * src/app/icon.svg (the favicon).
 */
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="logo"
    >
      <path
        className="logo__s"
        pathLength={100}
        d="M43 16.5C39.5 12.5 33 11.5 27.5 12.8 20.5 14.5 18 21.5 22.5 25.6 27.5 30 39.5 29.8 43.4 36.6 47 43 42 50.5 32.5 51.6 25.5 52.4 19.6 49.8 16.5 45.5"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="logo__dot" cx="51.5" cy="48.5" r="4.5" fill="var(--color-signal, #f2a93b)" />
    </svg>
  );
}
