export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`fill-current ${className ?? ""}`}>
      <path d="M12 2 23 21H1z" />
    </svg>
  );
}
