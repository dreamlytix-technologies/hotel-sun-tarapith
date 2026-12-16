/** Hotel Sun mark: the sun with Tara's star inside it. */
export function Mark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="31" fill="#f3bd25" />
      <path fill="#9c1f23" d="M32 6l4.6 14.9 13.8-7.3-7.3 13.8L58 32l-14.9 4.600 7.300 13.800-13.800-7.300L32 58l-4.600-14.900-13.800 7.300 7.300-13.800L6 32l14.900-4.600-7.300-13.800 13.800 7.300z" />
    </svg>
  );
}
