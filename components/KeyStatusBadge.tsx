"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Polls connection status (booleans only, never the key) so the nav reflects
// whether generation is available.
export function KeyStatusBadge() {
  const [connected, setConnected] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const res = await fetch("/api/session/status", { cache: "no-store" });
        const data = (await res.json()) as { connected: boolean };
        if (active) setConnected(data.connected);
      } catch {
        if (active) setConnected(false);
      }
    };
    check();
    const id = setInterval(check, 30_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const dot = connected === null ? "bg-slate-500" : connected ? "bg-emerald-400" : "bg-amber-400";
  const label = connected === null ? "Checking…" : connected ? "Key connected" : "Not connected";

  return (
    <Link
      href="/settings"
      className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-1.5 text-xs text-slate-300 hover:border-brand/50"
    >
      <span className={`inline-block h-2 w-2 rounded-full ${dot} ${connected === null ? "animate-pulse" : ""}`} />
      {label}
    </Link>
  );
}
