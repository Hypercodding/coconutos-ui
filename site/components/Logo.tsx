/** CoconutOS mark from the brand board: lime ground, black ring, three dots. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#C8F04A" />
      <circle cx="32" cy="32" r="18" fill="none" stroke="#121A16" strokeWidth="6" />
      <circle cx="26" cy="28" r="3" fill="#121A16" />
      <circle cx="38" cy="28" r="3" fill="#121A16" />
      <circle cx="32" cy="38" r="3" fill="#121A16" />
    </svg>
  );
}
