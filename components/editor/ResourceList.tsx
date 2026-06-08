"use client";

import { Resource } from "@/lib/course";
import { IconButton } from "./IconButton";

const KIND_LABEL: Record<string, string> = {
  video: "Video",
  article: "Article",
  doc: "Docs",
  other: "Link",
};

// Curated public learning resources attached to a lesson. Read-mostly: the
// learner can mark a resource done (progress tracking) or remove an unwanted
// one. Resources themselves are sourced by generation, not hand-authored here.
export function ResourceList({
  resources,
  onChange,
}: {
  resources: Resource[];
  onChange: (resources: Resource[]) => void;
}) {
  if (!resources.length) return null;

  function patch(id: string, next: Partial<Resource>) {
    onChange(resources.map((r) => (r.id === id ? { ...r, ...next } : r)));
  }
  function remove(id: string) {
    onChange(resources.filter((r) => r.id !== id));
  }

  return (
    <ul className="mt-2 space-y-1.5 border-l border-surface-border pl-3">
      {resources.map((r) => (
        <li key={r.id} className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={r.completed ?? false}
            onChange={(e) => patch(r.id, { completed: e.target.checked })}
            className="mt-1 h-4 w-4 shrink-0 accent-brand"
            aria-label={`Mark "${r.title}" complete`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`truncate font-medium text-brand hover:underline ${r.completed ? "line-through opacity-60" : ""}`}
              >
                {r.title || r.url}
              </a>
              <span className="shrink-0 rounded bg-surface-raised px-1.5 py-0.5 text-[11px] uppercase tracking-wide text-slate-400">
                {KIND_LABEL[r.kind ?? "other"] ?? "Link"}
              </span>
            </div>
            {r.note && <p className="mt-0.5 text-xs text-slate-500">{r.note}</p>}
          </div>
          <IconButton label="Remove resource" onClick={() => remove(r.id)} kind="trash" />
        </li>
      ))}
    </ul>
  );
}
