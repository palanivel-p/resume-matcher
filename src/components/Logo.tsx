/** Lines of a résumé, one of them highlighted. The browser tab shows the same picture: src/app/icon.svg. */
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="32" height="32" rx="8" fill="#3d5ce0" />
      <path d="M8 8.75h16M8 23.25h10" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <rect x="5.5" y="12.5" width="21" height="7" rx="2" fill="#c6f29b" />
    </svg>
  );
}
