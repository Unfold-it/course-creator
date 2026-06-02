"use client";

import { Module, Lesson } from "@/lib/course";
import { Button, TextArea, TextInput } from "@/components/ui";
import { LessonRow } from "./LessonRow";
import { IconButton } from "./IconButton";

export interface ModuleHandlers {
  onModulePatch: (patch: Partial<Omit<Module, "id" | "lessons">>) => void;
  onRemoveModule: () => void;
  onMoveModule: (dir: -1 | 1) => void;
  onAddLesson: () => void;
  onLessonPatch: (lessonId: string, patch: Partial<Omit<Lesson, "id">>) => void;
  onRemoveLesson: (lessonId: string) => void;
  onMoveLesson: (lessonId: string, index: number, dir: -1 | 1) => void;
}

export function ModuleEditor({
  module,
  index,
  total,
  handlers,
}: {
  module: Module;
  index: number;
  total: number;
  handlers: ModuleHandlers;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start gap-2">
        <span className="mt-2 select-none text-sm font-semibold text-brand-soft">{index + 1}</span>
        <div className="flex-1">
          <TextInput
            value={module.title}
            onChange={(e) => handlers.onModulePatch({ title: e.target.value })}
            placeholder={`Module ${index + 1} title`}
          />
        </div>
        <IconButton label="Move module up" disabled={index === 0} onClick={() => handlers.onMoveModule(-1)} kind="up" />
        <IconButton label="Move module down" disabled={index === total - 1} onClick={() => handlers.onMoveModule(1)} kind="down" />
        <IconButton label="Remove module" onClick={handlers.onRemoveModule} kind="trash" />
      </div>

      <TextArea
        value={module.description ?? ""}
        onChange={(e) => handlers.onModulePatch({ description: e.target.value })}
        placeholder="Optional module description"
        className="mt-3"
      />

      <div className="mt-4 space-y-2">
        {module.lessons.map((lesson, li) => (
          <LessonRow
            key={lesson.id}
            lesson={lesson}
            index={li}
            total={module.lessons.length}
            onChange={(patch) => handlers.onLessonPatch(lesson.id, patch)}
            onRemove={() => handlers.onRemoveLesson(lesson.id)}
            onMove={(dir) => handlers.onMoveLesson(lesson.id, li, dir)}
          />
        ))}
      </div>

      <Button variant="ghost" className="mt-3" onClick={handlers.onAddLesson}>
        <IconSpan /> Add lesson
      </Button>
    </div>
  );
}

function IconSpan() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
