"use client";

import { useEffect, useRef, useState } from "react";

export type PollPhase = "idle" | "polling" | "completed" | "failed" | "timeout" | "error";

interface PollState {
  phase: PollPhase;
  progress: { overallPercent: number } | null;
  message: string | null;
}

const INTERVAL_MS = 3000;
const MAX_POLLS = 60; // ~3 minutes

// Polls a goal's generation status until it completes, fails, or times out.
// Pass goalId=null to stay idle. The hook owns the interval and aborts the
// in-flight request on unmount or when the next tick fires.
export function usePollGoal(goalId: string | null): PollState {
  const [state, setState] = useState<PollState>({ phase: "idle", progress: null, message: null });
  const pollsRef = useRef(0);

  useEffect(() => {
    if (!goalId) {
      setState({ phase: "idle", progress: null, message: null });
      return;
    }

    let active = true;
    pollsRef.current = 0;
    setState({ phase: "polling", progress: null, message: "Generating your course…" });
    let controller: AbortController | null = null;

    const tick = async () => {
      if (!active) return;
      pollsRef.current += 1;
      if (pollsRef.current > MAX_POLLS) {
        setState({ phase: "timeout", progress: null, message: "Still generating. This is taking longer than usual." });
        clearInterval(id);
        return;
      }
      controller?.abort();
      controller = new AbortController();
      try {
        const res = await fetch(`/api/goals/${goalId}/status`, { cache: "no-store", signal: controller.signal });
        if (!res.ok) {
          if (res.status === 401) {
            setState({ phase: "error", progress: null, message: "Your key is no longer connected." });
            clearInterval(id);
          }
          return;
        }
        const data = (await res.json()) as {
          planGenerationStatus: string;
          progress: { overallPercent: number } | null;
        };
        if (!active) return;

        if (data.planGenerationStatus === "completed") {
          setState({ phase: "completed", progress: data.progress, message: null });
          clearInterval(id);
        } else if (data.planGenerationStatus === "failed") {
          setState({ phase: "failed", progress: data.progress, message: "Generation failed. Please try again." });
          clearInterval(id);
        } else {
          setState({ phase: "polling", progress: data.progress, message: "Generating your course…" });
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        // transient network error; keep polling
      }
    };

    const id = setInterval(tick, INTERVAL_MS);
    tick();

    return () => {
      active = false;
      controller?.abort();
      clearInterval(id);
    };
  }, [goalId]);

  return state;
}
