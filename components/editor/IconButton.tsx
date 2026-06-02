"use client";

type Kind = "up" | "down" | "trash" | "plus";

const PATHS: Record<Kind, React.ReactNode> = {
  up: <path d="M6 14l6-6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  down: <path d="M6 10l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  trash: (
    <path
      d="M5 7h14M10 7V5h4v2M6 7l1 12h10l1-12"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  plus: <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
};

export function IconButton({
  kind,
  label,
  onClick,
  disabled,
}: {
  kind: Kind;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-surface-border text-slate-400 transition-colors hover:border-brand/50 hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        {PATHS[kind]}
      </svg>
    </button>
  );
}
