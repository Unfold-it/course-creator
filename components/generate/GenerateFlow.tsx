"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { GoalForm, GenerateInput } from "./GoalForm";
import { ClarificationReview } from "./ClarificationReview";
import { GenerationProgress } from "@/components/GenerationProgress";
import { usePollGoal } from "@/hooks/usePollGoal";
import { ClarificationQuestion, UnfoldGoalStatus } from "@/lib/unfold-types";
import { goalToCourse } from "@/lib/mapping";
import { saveDraft } from "@/lib/draft";
import { newId } from "@/lib/ids";

type Phase = "form" | "review" | "generating";

export function GenerateFlow() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("form");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [goalId, setGoalId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ClarificationQuestion[]>([]);
  const inputRef = useRef<GenerateInput | null>(null);
  const requestIdRef = useRef<string>(newId());

  const poll = usePollGoal(phase === "generating" ? goalId : null);

  // When generation completes, fetch the full goal, map to a Course, save the
  // draft, and hand off to the editor.
  useEffect(() => {
    if (poll.phase !== "completed" || !goalId) return;
    let active = true;
    (async () => {
      try {
        const fetchGoal = async (): Promise<UnfoldGoalStatus> => {
          const res = await fetch(`/api/goals/${goalId}`, { cache: "no-store" });
          if (!res.ok) {
            if (res.status === 401) {
              router.push("/settings");
              throw new Error("unauthorized");
            }
            throw new Error("Could not load the generated course.");
          }
          return (await res.json()) as UnfoldGoalStatus;
        };
        const stepCount = (g: UnfoldGoalStatus) => g.steps?.length ?? 0;
        const resourceCount = (g: UnfoldGoalStatus) =>
          (g.steps ?? []).reduce((n, s) => n + (s.resources?.length ?? 0), 0);

        // The backend reports planGenerationStatus=completed as soon as the plan
        // row exists, but two things land slightly after: the Step rows sync
        // (~0.5s) and the AI-suggested resources persist (~0.5s). Since we map
        // only once here, a single fetch in either window would save an empty or
        // resourceless course. Refetch a few times while the plan looks
        // incomplete (no steps, or steps but no resources yet). Bounded +
        // tolerant: if they genuinely never arrive we map what we have rather
        // than blocking the handoff.
        let goal = await fetchGoal();
        for (
          let i = 0;
          i < 3 && active && (stepCount(goal) === 0 || resourceCount(goal) === 0);
          i++
        ) {
          await new Promise((r) => setTimeout(r, 1500));
          if (!active) return;
          goal = await fetchGoal();
        }
        if (!active) return;
        const course = goalToCourse(goal, {
          now: Date.now(),
          generatedFrom: "generate",
          level: inputRef.current?.level,
          duration: inputRef.current?.duration,
        });
        if (!active) return;
        saveDraft(course);
        router.push("/editor");
      } catch (e) {
        // "unauthorized" is the sentinel from fetchGoal after it already
        // redirected to /settings -- don't flash an error in that case.
        if (active && (e as Error).message !== "unauthorized") {
          setError((e as Error).message);
          setPhase("review");
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [poll.phase, goalId, router]);

  const handleError = async (res: Response): Promise<boolean> => {
    if (res.ok) return false;
    if (res.status === 401) {
      router.push("/settings");
      return true;
    }
    const data = (await res.json().catch(() => ({}))) as { message?: string };
    setError(data.message ?? "Something went wrong.");
    return true;
  };

  const startGenerate = async (input: GenerateInput) => {
    inputRef.current = input;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, requestId: requestIdRef.current }),
      });
      if (await handleError(res)) return;
      const data = (await res.json()) as { goalId: string; status: string; questions?: ClarificationQuestion[] };
      setGoalId(data.goalId);
      if (data.questions?.length) {
        setQuestions(data.questions);
        setPhase("review");
      } else {
        // No clarification needed; generation already underway.
        setPhase("generating");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitClarification = async (answers: Record<string, string | string[]>, acceptAgentAnswers: boolean) => {
    if (!goalId) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/clarify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalId, answers, acceptAgentAnswers }),
      });
      if (await handleError(res)) return;
      setPhase("generating");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <Card className="border-red-500/40 bg-red-950/20 text-sm text-red-300">{error}</Card>
      )}

      {phase === "form" && <GoalForm onSubmit={startGenerate} busy={busy} />}

      {phase === "review" && (
        <ClarificationReview questions={questions} onSubmit={submitClarification} busy={busy} />
      )}

      {phase === "generating" && (
        <>
          <GenerationProgress message={poll.message} percent={poll.progress?.overallPercent ?? null} />
          {(poll.phase === "failed" || poll.phase === "timeout" || poll.phase === "error") && (
            <Card className="space-y-3 text-sm text-slate-300">
              <p>{poll.message}</p>
              <Button variant="secondary" onClick={() => setPhase("form")}>
                Start over
              </Button>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
