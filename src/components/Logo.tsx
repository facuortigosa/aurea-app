type LogoProps = {
  className?: string;
  size?: number;
};

/**
 * Original Aurea mark: three overlapping arcs reading as a flower/bloom,
 * with a small diamond heart. Simple enough to render crisply at 20px for
 * the nav and at 64px for the splash state.
 */
export function Logo({ className, size = 40 }: LogoProps) {
  return (
    <svg
      viewBox="0 0 64 44"
      width={size}
      height={(size * 44) / 64}
      className={className}
      fill="none"
    >
      <path
        d="M12 40c-4-8-3-17 4.5-22.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M52 40c4-8 3-17-4.5-22.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M21 38c-3-10-1.5-20 7-26"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M43 38c3-10 1.5-20-7-26"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M32 4c4 8 4 16 0 24-4-8-4-16 0-24Z" fill="currentColor" />
      <rect
        x="28.3"
        y="30.3"
        width="7.4"
        height="7.4"
        rx="1.2"
        transform="rotate(45 32 34)"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}
