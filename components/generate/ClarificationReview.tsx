"use client";

import { useState } from "react";
import { Badge, Button, ChipGroup, TextArea } from "@/components/ui";
import { ClarificationQuestion } from "@/lib/unfold-types";

type AnswerValue = string | string[];

function initialAnswer(q: ClarificationQuestion): AnswerValue {
  const isMulti = q.type === "chips" && q.multiSelect;
  if (isMulti) return q.agentAnswer ? [q.agentAnswer] : [];
  return q.agentAnswer ?? "";
}

export function ClarificationReview({
  questions,
  onSubmit,
  busy,
}: {
  questions: ClarificationQuestion[];
  onSubmit: (answers: Record<string, AnswerValue>, acceptAgentAnswers: boolean) => void;
  busy: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, initialAnswer(q)])),
  );

  const set = (id: string, v: AnswerValue) => setAnswers((prev) => ({ ...prev, [id]: v }));

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-slate-400">
          UnfoldIt pre-filled these from your goal. Adjust anything that looks off, or accept all suggestions.
        </p>
        <Button variant="secondary" onClick={() => onSubmit({}, true)} disabled={busy}>
          Accept all
        </Button>
      </div>

      {questions.map((q) => (
        <div key={q.id} className="card p-4">
          <div className="mb-2 flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate-100">{q.text}</span>
            {q.agentConfidence && (
              <Badge tone={q.agentConfidence === "high" ? "good" : q.agentConfidence === "low" ? "warn" : "neutral"}>
                {q.agentConfidence} confidence
              </Badge>
            )}
          </div>

          <QuestionControl q={q} value={answers[q.id]} onChange={(v) => set(q.id, v)} />

          {q.defaultAssumption && <p className="mt-2 text-xs text-slate-500">Assumption: {q.defaultAssumption}</p>}
        </div>
      ))}

      <Button onClick={() => onSubmit(answers, false)} disabled={busy}>
        {busy ? "Submitting…" : "Build my course"}
      </Button>
    </div>
  );
}

function QuestionControl({
  q,
  value,
  onChange,
}: {
  q: ClarificationQuestion;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  if (q.type === "chips" && q.options?.length) {
    return <ChipGroup options={q.options} value={value} onChange={onChange} multi={!!q.multiSelect} />;
  }
  if (q.type === "toggle") {
    return <ChipGroup options={["Yes", "No"]} value={typeof value === "string" ? value : ""} onChange={onChange} />;
  }
  if (q.type === "range" && q.options?.length) {
    return <ChipGroup options={q.options} value={typeof value === "string" ? value : ""} onChange={onChange} />;
  }
  // default: free text
  return (
    <TextArea
      value={Array.isArray(value) ? value.join(", ") : value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Your answer…"
    />
  );
}
