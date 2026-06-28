import { cn } from "@/lib/utils";

/**
 * Quill mark — a feather/nib, the classic instrument of record-keeping.
 * A quiet nod to filings being *filed* and written. Stroke-based to sit
 * consistently alongside the lucide icon set used across the app.
 */
export function QuillMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-6", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
      <line x1="16" y1="8" x2="2" y2="22" />
      <line x1="17.5" y1="15" x2="9" y2="15" />
    </svg>
  );
}

export function QuillLogo({
  className,
  markClassName,
  wordmark = true,
}: {
  className?: string;
  markClassName?: string;
  wordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <QuillMark className={cn("size-6", markClassName)} />
      {wordmark && (
        <span className="text-[1.35rem] font-semibold tracking-tight">Quill</span>
      )}
    </span>
  );
}
