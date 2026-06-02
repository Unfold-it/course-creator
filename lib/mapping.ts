// The ONLY place UnfoldIt shapes touch the internal Course model. Maps an
// UnfoldIt goal/plan into a Course on the way in, and a Course into the import
// payload on the way out. UnfoldIt enrichment fields are preserved into the
// optional `meta` fields even though the v1 UI does not render them.
import { Course, Module, Lesson, LessonType, newCourse, newModule, newLesson, EnrichmentMeta } from "./course";
import { UnfoldGoalStatus, UnfoldStep } from "./unfold-types";

const LESSON_TYPES: LessonType[] = ["research", "work", "decision", "verification"];

export function goalToCourse(
  goal: UnfoldGoalStatus,
  opts: { now: number; generatedFrom?: "generate" | "template"; level?: string; duration?: string },
): Course {
  const steps = (goal.steps ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const modules: Module[] = steps.map((step) => stepToModule(step));

  return newCourse({
    now: opts.now,
    title: goal.title,
    description: goal.description ?? undefined,
    level: opts.level,
    duration: opts.duration,
    modules,
    meta: {
      createdAt: opts.now,
      updatedAt: opts.now,
      generatedFrom: opts.generatedFrom,
      sourceGoalId: goal.goalId,
      enrichment: goal.metadata ? { goalMetadata: goal.metadata } : undefined,
    },
  });
}

function stepToModule(step: UnfoldStep): Module {
  const lessons: Lesson[] = (step.substeps ?? []).map(substepToLesson);
  return newModule({
    title: step.title,
    description: step.description ?? undefined,
    lessons,
    meta: enrichmentOf(step),
  });
}

function substepToLesson(sub: UnfoldStep): Lesson {
  return newLesson({
    title: sub.title,
    description: sub.description ?? undefined,
    type: undefined, // UnfoldIt substep type is not always present on read; left to the editor.
    meta: enrichmentOf(sub),
  });
}

function enrichmentOf(step: UnfoldStep): EnrichmentMeta | undefined {
  const meta: EnrichmentMeta = {};
  if (step.durationEstimate != null) meta.durationEstimate = step.durationEstimate;
  if (step.complexity != null) meta.complexity = step.complexity;
  if (step.priority != null) meta.priority = step.priority;
  if (step.isCriticalPath != null) meta.isCriticalPath = step.isCriticalPath;
  if (step.isQuickWin != null) meta.isQuickWin = step.isQuickWin;
  if (step.confidence != null) meta.confidence = step.confidence;
  if (step.id) meta.sourceStepId = step.id;
  return Object.keys(meta).length ? meta : undefined;
}

// Course -> POST /goals/import `steps[]` payload. Drops client-only ids.
export function courseToImportSteps(course: Course) {
  return course.modules.map((m) => ({
    title: m.title,
    description: m.description,
    substeps: m.lessons.map((l) => ({
      title: l.title,
      description: l.description,
      type: l.type && (LESSON_TYPES as string[]).includes(l.type) ? l.type : undefined,
    })),
  }));
}
