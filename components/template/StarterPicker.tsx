"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui";
import { STARTERS, starterToCourse, Starter } from "@/lib/starters";
import { saveDraft } from "@/lib/draft";

// Picking a starter seeds the local draft and opens the editor. No API call is
// needed to start from a template; AI enrichment is offered later in the editor.
export function StarterPicker() {
  const router = useRouter();

  const pick = (starter: Starter) => {
    saveDraft(starterToCourse(starter, Date.now()));
    router.push("/editor");
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {STARTERS.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => pick(s)}
          className="card flex flex-col p-5 text-left transition-colors hover:border-brand/50"
        >
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-100">{s.name || "Untitled"}</span>
            {s.raw === null ? <Badge>blank</Badge> : <Badge tone="brand">{s.raw.steps.length} modules</Badge>}
          </div>
          {s.description && <p className="mt-2 text-sm text-slate-400 line-clamp-3">{s.description}</p>}
        </button>
      ))}
    </div>
  );
}
