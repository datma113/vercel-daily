/**
 * Loading placeholder. Uses the current text colour at low opacity so it is
 * visible on any background; callers set size and rounding.
 */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse bg-current/10 ${className}`} />;
}
