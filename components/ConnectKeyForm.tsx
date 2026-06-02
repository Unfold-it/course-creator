"use client";

import { useEffect, useState } from "react";
import { Button, Card, Field, TextInput } from "@/components/ui";

type Status = { connected: boolean; connectedAt: number | null };

export function ConnectKeyForm() {
  const [status, setStatus] = useState<Status | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const res = await fetch("/api/session/status", { cache: "no-store" });
      setStatus((await res.json()) as Status);
    } catch {
      setStatus({ connected: false, connectedAt: null });
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const connect = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/session/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setError(data.message ?? "Could not connect that key.");
        return;
      }
      setApiKey("");
      await refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const disconnect = async () => {
    setBusy(true);
    setError(null);
    try {
      await fetch("/api/session/disconnect", { method: "POST" });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="max-w-xl">
      {status?.connected ? (
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-sm font-medium text-slate-100">Connected to UnfoldIt</span>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Your API key is stored only in an encrypted, httpOnly cookie on this device. AI generation is available.
          </p>
          <Button variant="danger" className="mt-4" onClick={disconnect} disabled={busy}>
            Disconnect
          </Button>
        </div>
      ) : (
        <div>
          <Field
            label="UnfoldIt API key"
            required
            hint="Get one at app.unfoldit.com under Organization → API Keys. Scopes needed: goals:create, goals:read."
          >
            <TextInput
              type="password"
              autoComplete="off"
              placeholder="unfold_sk_…"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && apiKey && connect()}
            />
          </Field>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          <Button className="mt-4" onClick={connect} disabled={busy || !apiKey}>
            {busy ? "Validating…" : "Connect"}
          </Button>
        </div>
      )}
    </Card>
  );
}
