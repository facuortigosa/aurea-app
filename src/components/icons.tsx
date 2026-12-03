// Custom, hand-drawn icon set for Aurea — intentionally not a generic
// off-the-shelf icon library, so the UI doesn't read as templated.

type IconProps = { className?: string; strokeWidth?: number };

export function IconHome({ className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M4.5 12.5 12 5.5l7.5 7"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.5V18a.75.75 0 0 0 .75.75H10v-4.25c0-.69.56-1.25 1.25-1.25h1.5c.69 0 1.25.56 1.25 1.25v4.25h2.75a.75.75 0 0 0 .75-.75v-7.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconTimerRing({ className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle
        cx="12"
        cy="13"
        r="7"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M12 9.5V13l2.6 1.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 4h4M12 4v2"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconBreath({ className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M3.5 9.5c2.2-2.4 6-2.4 6.8 0 .5 1.6-.6 2.8-2 2.8-1 0-1.8-.6-1.8-1.6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 14.5c-2.2 2.4-6 2.4-6.8 0-.5-1.6.6-2.8 2-2.8 1 0 1.8.6 1.8 1.6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 9.5c0 5.2 3.7 8 6.8 8M20.5 14.5c0-5.2-3.7-8-6.8-8"
        stroke="currentColor"
        strokeWidth={strokeWidth * 0.75}
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

export function IconLeaf({ className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M6 18c-1.2-5.6 1.4-10.8 11-11.8.6 8.8-3 12.6-11 11.8Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M7 17c3-3.2 5.6-6 9.5-9.2"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconPlay({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M8.5 6.2c0-.9 1-1.5 1.8-1l8 5.8c.7.5.7 1.5 0 2l-8 5.8c-.8.5-1.8-.1-1.8-1V6.2Z" />
    </svg>
  );
}

export function IconPause({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <rect x="7.5" y="6" width="3.2" height="12" rx="1" />
      <rect x="13.3" y="6" width="3.2" height="12" rx="1" />
    </svg>
  );
}

export function IconReset({ className, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M5 12a7 7 0 1 1 2.1 5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M5 17v-4h4"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconHeart({
  className,
  filled = false,
  strokeWidth = 1.6,
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      className={className}
    >
      <path
        d="M12 19.2S4 14.3 4 9.1C4 6.6 6 4.8 8.3 4.8c1.5 0 2.9.8 3.7 2.1.8-1.3 2.2-2.1 3.7-2.1C18 4.8 20 6.6 20 9.1c0 5.2-8 10.1-8 10.1Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconChevronLeft({ className, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M14.5 6.5 8.5 12l6 5.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconSparkle({ className, strokeWidth = 1.4 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 4.5c.4 2.9 1 4.6 2.1 5.7 1.1 1.1 2.8 1.7 5.7 2.1-2.9.4-4.6 1-5.7 2.1-1.1 1.1-1.7 2.8-2.1 5.7-.4-2.9-1-4.6-2.1-5.7-1.1-1.1-2.8-1.7-5.7-2.1 2.9-.4 4.6-1 5.7-2.1 1.1-1.1 1.7-2.8 2.1-5.7Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}
