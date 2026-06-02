"use client";

import { Card, Spinner } from "@/components/ui";

export function GenerationProgress({ message, percent }: { message?: string | null; percent?: number | null }) {
  return (
    <Card className="flex flex-col items-center gap-3 py-10 text-center">
      <Spinner className="text-brand" />
      <p className="text-sm font-medium text-slate-200">{message ?? "Generating your course…"}</p>
      {typeof percent === "number" && percent > 0 && (
        <div className="mt-1 h-1.5 w-48 overflow-hidden rounded-full bg-surface-raised">
          <div className="h-full bg-brand transition-all" style={{ width: `${Math.min(100, percent)}%` }} />
        </div>
      )}
      <p className="text-xs text-slate-500">This usually takes 30 to 90 seconds.</p>
    </Card>
  );
}
