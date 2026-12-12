/**
 * Viterail logo: a single-stroke "V" whose right arm ends in a round route-pin dot,
 * next to the wordmark ("Vite" in white, "rail" in mint). Made for the dark green navbar/footer.
 */
export function Logo({ size = 28, wordmark = true }: { size?: number; wordmark?: boolean }) {
  return (
    <span className="logo-mark">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5.5 7.5 15 24.5 24.5 8" fill="none" stroke="var(--green-100)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24.5" cy="8" r="3.6" fill="var(--green-100)" />
      </svg>
      {wordmark && (
        <span className="logo-word">
          Vite<span>rail</span>
        </span>
      )}
    </span>
  );
}
