/** Snow piled along the bottom edge of a dark banner (winter only). */
export function SnowDrift() {
  return (
    <span aria-hidden className="snow-drift">
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none">
        <path
          fill="currentColor"
          d="M0 40V26c40-8 70-14 110-10s60 12 110 9 70-16 120-16 80 14 130 13 70-12 120-13 70 10 120 11 80-12 130-12 70 12 120 12 70-9 110-10 60 6 130 6V40Z"
        />
      </svg>
    </span>
  );
}
