"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { Course } from "@/lib/course";
import * as ops from "@/lib/course-ops";
import { loadDraft, saveDraft, clearDraft } from "@/lib/draft";
import { CourseMetaEditor } from "./CourseMeta";
import { ModuleEditor, ModuleHandlers } from "./ModuleEditor";
import { ExportPanel } from "@/components/export/ExportPanel";

export function CourseEditor() {
  const [course, setCourse] = useState<Course | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCourse(loadDraft());
    setLoaded(true);
  }, []);

  // Every mutation runs a pure course-op then persists the draft.
  const apply = (fn: (c: Course, now: number) => Course) => {
    setCourse((prev) => {
      if (!prev) return prev;
      const next = fn(prev, Date.now());
      saveDraft(next);
      return next;
    });
  };

  const replaceWith = (next: Course) => {
    saveDraft(next);
    setCourse(next);
  };

  const startOver = () => {
    clearDraft();
    setCourse(null);
  };

  if (!loaded) return null;

  if (!course) {
    return (
      <Card className="text-center">
        <p className="text-sm text-slate-300">No course in progress yet.</p>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/create/generate">
            <Button>Generate with AI</Button>
          </Link>
          <Link href="/create/template">
            <Button variant="secondary">Start From Template</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const handlersFor = (moduleId: string): ModuleHandlers => ({
    onModulePatch: (patch) => apply((c, now) => ops.updateModule(c, moduleId, patch, now)),
    onRemoveModule: () => apply((c, now) => ops.removeModule(c, moduleId, now)),
    onMoveModule: (dir) =>
      apply((c, now) => {
        const i = c.modules.findIndex((m) => m.id === moduleId);
        return ops.reorderModules(c, i, i + dir, now);
      }),
    onAddLesson: () => apply((c, now) => ops.addLesson(c, moduleId, { title: "" }, now)),
    onLessonPatch: (lessonId, patch) => apply((c, now) => ops.updateLesson(c, moduleId, lessonId, patch, now)),
    onRemoveLesson: (lessonId) => apply((c, now) => ops.removeLesson(c, moduleId, lessonId, now)),
    onMoveLesson: (lessonId, index, dir) => apply((c, now) => ops.reorderLessons(c, moduleId, index, index + dir, now)),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          {course.meta?.generatedFrom === "generate" ? "Generated with AI" : course.meta?.generatedFrom === "template" ? "From template" : "Draft"}
          {" · autosaved locally"}
        </p>
        <Button variant="ghost" onClick={startOver}>
          Start over
        </Button>
      </div>

      <CourseMetaEditor course={course} onChange={(patch) => apply((c, now) => ops.updateCourseMeta(c, patch, now))} />

      <div className="space-y-4">
        {course.modules.map((m, i) => (
          <ModuleEditor key={m.id} module={m} index={i} total={course.modules.length} handlers={handlersFor(m.id)} />
        ))}
      </div>

      <Button variant="secondary" onClick={() => apply((c, now) => ops.addModule(c, { title: "" }, now))}>
        Add module
      </Button>

      <ExportPanel course={course} onImport={replaceWith} />
    </div>
  );
}
