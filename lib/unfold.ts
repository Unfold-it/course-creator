// Per-user UnfoldIt API client. Unlike the ai-academy reference (which read a
// single process.env.UNFOLD_API_KEY), this is a FACTORY that closes over the
// caller's key. Every request resolves the key from the encrypted session
// cookie and builds a fresh client, so each user uses their own org key and the
// key never touches the browser.
import {
  UnfoldGoalStatus,
  UnfoldUnfoldResponse,
  ClarifySubmitResponse,
  ImportPlanResponse,
  UnfoldContext,
} from "./unfold-types";

const BASE = (process.env.UNFOLD_API_URL ?? "https://api.unfoldit.com").replace(/\/+$/, "");

export class UnfoldError extends Error {
  constructor(public status: number, public detail: string) {
    super(`Unfold API ${status}: ${detail}`);
    this.name = "UnfoldError";
  }
}

export interface CreateGoalParams {
  title: string;
  description?: string;
  context?: UnfoldContext;
  goalContext?: string;
  priority?: string;
  metadata?: Record<string, string>;
  requestId?: string;
}

export interface ImportPlanParams {
  title: string;
  description?: string;
  steps: { title: string; description?: string; substeps?: { title: string; description?: string; type?: string }[] }[];
  priority?: string;
  metadata?: Record<string, string>;
  requestId?: string;
}

export function unfoldClient(apiKey: string) {
  async function req<T>(method: string, path: string, body?: unknown, timeoutMs?: number): Promise<T> {
    const res = await fetch(`${BASE}/api/v1/ext${path}`, {
      method,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined,
    });

    if (!res.ok) {
      let detail = "";
      try {
        const e = (await res.json()) as { detail?: string };
        detail = e.detail ?? "";
      } catch {
        try { detail = await res.text(); } catch { detail = ""; }
      }
      throw new UnfoldError(res.status, detail);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  return {
    // Cheap call used to validate a pasted key (needs only goals:read).
    getResourceCategories: () => req<unknown>("GET", "/goals/resource-categories"),

    // Tier 1 AI generation: returns clarification questions to review.
    createGoal: (p: CreateGoalParams) =>
      req<UnfoldUnfoldResponse>(
        "POST",
        "/goals/unfold",
        {
          title: p.title,
          description: p.description,
          context: p.context,
          goalContext: p.goalContext ?? "professional",
          priority: p.priority ?? "medium",
          autoRespond: false,
          category: "learning",
          // Ask the planner to emit curated public learning links per step;
          // the backend persists them as resources surfaced on goal status.
          suggestResources: true,
          claimExpiresInDays: 30,
          metadata: p.metadata,
          requestId: p.requestId,
        },
        55_000,
      ),

    submitClarification: (goalId: string, p: { answers?: Record<string, unknown>; acceptAgentAnswers?: boolean }) =>
      req<ClarifySubmitResponse>("POST", `/goals/${goalId}/clarify/submit-all`, {
        answers: p.answers ?? {},
        acceptAgentAnswers: p.acceptAgentAnswers ?? true,
      }),

    // Tier 3 template import with AI enrichment.
    importPlan: (p: ImportPlanParams) =>
      req<ImportPlanResponse>(
        "POST",
        "/goals/import",
        {
          title: p.title,
          description: p.description,
          steps: p.steps,
          goalContext: "professional",
          priority: p.priority ?? "medium",
          enrich: true,
          category: "learning",
          claimExpiresInDays: 30,
          metadata: p.metadata,
          requestId: p.requestId,
        },
        55_000,
      ),

    getGoal: (id: string) => req<UnfoldGoalStatus>("GET", `/goals/${id}`),
  };
}

export type UnfoldClient = ReturnType<typeof unfoldClient>;
