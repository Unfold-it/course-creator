// Shared error envelope for API route handlers. Translates the app's typed
// errors into stable JSON responses the client can branch on.
import { NextResponse } from "next/server";
import { NotConnectedError } from "./session";
import { UnfoldError } from "./unfold";

const SCOPE_HINTS: Record<string, string> = {
  "/goals/unfold": "goals:create",
  "/goals/import": "goals:create",
  "/goals/": "goals:read",
};

export function errorResponse(err: unknown): NextResponse {
  if (err instanceof NotConnectedError) {
    return NextResponse.json({ error: "not_connected", message: "Connect your UnfoldIt API key in Settings." }, { status: 401 });
  }

  if (err instanceof UnfoldError) {
    if (err.status === 401) {
      return NextResponse.json(
        { error: "key_invalid", message: "Your UnfoldIt API key was rejected. It may have been revoked." },
        { status: 401 },
      );
    }
    if (err.status === 403) {
      return NextResponse.json(
        { error: "scope_missing", message: `Your API key is missing a required scope (${err.detail || "goals:create / goals:read"}).` },
        { status: 403 },
      );
    }
    return NextResponse.json({ error: "unfold_error", message: err.detail || err.message }, { status: err.status || 502 });
  }

  if (err instanceof Error && err.name === "TimeoutError") {
    return NextResponse.json(
      { error: "timeout", message: "UnfoldIt took too long to respond. The course may still be generating; check back shortly." },
      { status: 504 },
    );
  }

  return NextResponse.json({ error: "server_error", message: (err as Error)?.message ?? "Unexpected error." }, { status: 500 });
}

export function scopeHintFor(path: string): string | undefined {
  for (const [prefix, scope] of Object.entries(SCOPE_HINTS)) {
    if (path.startsWith(prefix)) return scope;
  }
  return undefined;
}
