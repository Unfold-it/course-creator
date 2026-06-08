"use client";

import { Lesson, LessonType, Resource } from "@/lib/course";
import { TextInput } from "@/components/ui";
import { IconButton } from "./IconButton";
import { ResourceList } from "./ResourceList";

const TYPES: { value: LessonType | ""; label: string }[] = [
  { value: "", label: "No type" },
  { value: "research", label: "Research" },
  { value: "work", label: "Work" },
  { value: "decision", label: "Decision" },
  { value: "verification", label: "Verification" },
];

export function LessonRow({
  lesson,
  index,
  total,
  onChange,
  onRemove,
  onMove,
}: {
  lesson: Lesson;
  index: number;
  total: number;
  onChange: (patch: Partial<Omit<Lesson, "id">>) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  return (
    <div className="rounded-lg border border-surface-border bg-surface/40 p-3">
      <div className="flex items-center gap-2">
        <TextInput
          value={lesson.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder={`Lesson ${index + 1}`}
        />
        <select
          value={lesson.type ?? ""}
          onChange={(e) => onChange({ type: (e.target.value || undefined) as LessonType | undefined })}
          className="rounded-lg border border-surface-border bg-surface-raised px-2 py-2 text-sm text-slate-200 focus:border-brand/60 focus:outline-none"
          aria-label="Lesson type"
        >
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <IconButton label="Move up" disabled={index === 0} onClick={() => onMove(-1)} kind="up" />
        <IconButton label="Move down" disabled={index === total - 1} onClick={() => onMove(1)} kind="down" />
        <IconButton label="Remove lesson" onClick={onRemove} kind="trash" />
      </div>
      <TextInput
        value={lesson.description ?? ""}
        onChange={(e) => onChange({ description: e.target.value })}
        placeholder="Optional detail"
        className="mt-2"
      />
      <ResourceList
        resources={lesson.resources ?? []}
        onChange={(resources: Resource[]) => onChange({ resources: resources.length ? resources : undefined })}
      />
    </div>
  );
}
