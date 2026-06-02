"use client";

import { useState } from "react";
import { Button, ChipGroup, Field, TextArea, TextInput } from "@/components/ui";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const DURATIONS = ["1 week", "2 weeks", "1 month", "3 months", "Self-paced"];

export interface GenerateInput {
  goal: string;
  level: string;
  duration: string;
  advanced: {
    description?: string;
    techStack?: string[];
    successCriteria?: string;
    constraints?: string;
    industry?: string;
    additionalNotes?: string;
  };
}

export function GoalForm({ onSubmit, busy }: { onSubmit: (input: GenerateInput) => void; busy: boolean }) {
  const [goal, setGoal] = useState("");
  const [level, setLevel] = useState(LEVELS[0]);
  const [duration, setDuration] = useState(DURATIONS[2]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [successCriteria, setSuccessCriteria] = useState("");
  const [constraints, setConstraints] = useState("");
  const [industry, setIndustry] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  const submit = () => {
    if (!goal.trim()) return;
    onSubmit({
      goal: goal.trim(),
      level,
      duration,
      advanced: {
        description: description.trim() || undefined,
        techStack: techStack.trim() ? techStack.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
        successCriteria: successCriteria.trim() || undefined,
        constraints: constraints.trim() || undefined,
        industry: industry.trim() || undefined,
        additionalNotes: additionalNotes.trim() || undefined,
      },
    });
  };

  return (
    <div className="space-y-5">
      <Field label="What do you want to learn?" required hint="A clear goal works best, e.g. “Build production-ready REST APIs with FastAPI”.">
        <TextArea
          placeholder="Describe your learning goal…"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Experience level" required>
          <ChipGroup options={LEVELS} value={level} onChange={(v) => setLevel(v as string)} />
        </Field>
        <Field label="Target duration" required>
          <ChipGroup options={DURATIONS} value={duration} onChange={(v) => setDuration(v as string)} />
        </Field>
      </div>

      <button
        type="button"
        onClick={() => setShowAdvanced((v) => !v)}
        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={`transition-transform ${showAdvanced ? "rotate-90" : ""}`}>
          <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Advanced options {showAdvanced ? "" : "(optional)"}
      </button>

      {showAdvanced && (
        <div className="space-y-4 rounded-lg border border-surface-border bg-surface/40 p-4 animate-slide-up">
          <Field label="Extra context" hint="Anything that should shape the course.">
            <TextArea value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="Tools / tech to focus on" hint="Comma-separated, e.g. Python, Postgres, Docker.">
            <TextInput value={techStack} onChange={(e) => setTechStack(e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Success looks like">
              <TextInput value={successCriteria} onChange={(e) => setSuccessCriteria(e.target.value)} />
            </Field>
            <Field label="Constraints">
              <TextInput value={constraints} onChange={(e) => setConstraints(e.target.value)} />
            </Field>
            <Field label="Industry / domain">
              <TextInput value={industry} onChange={(e) => setIndustry(e.target.value)} />
            </Field>
            <Field label="Anything else">
              <TextInput value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} />
            </Field>
          </div>
        </div>
      )}

      <Button onClick={submit} disabled={busy || !goal.trim()}>
        {busy ? "Working…" : "Generate course"}
      </Button>
    </div>
  );
}
