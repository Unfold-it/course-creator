// The ONLY place UnfoldIt shapes touch the internal Course model. Maps an
// UnfoldIt goal/plan into a Course on the way in, and a Course into the import
// payload on the way out. UnfoldIt enrichment fields are preserved into the
// optional `meta` fields even though the v1 UI does not render them.
import { Course, Module, Lesson, LessonType, Resource, ResourceKind, newCourse, newModule, newLesson, EnrichmentMeta } from "./course";
import { UnfoldGoalStatus, UnfoldStep, UnfoldResource } from "./unfold-types";

const LESSON_TYPES: LessonType[] = ["research", "work", "decision", "verification"];

// The UnfoldIt ext planner emits a FLAT step list (no substeps) -- each step is
// a learning objective carrying its own curated resources. So we map each
// top-level step to a lesson and group them under a single "Learning path"
// module. (Progression bucketing -- splitting the path into leveled modules --
// is a deferred enhancement; the course already carries one target `level`.)
const DEFAULT_MODULE_TITLE = "Learning path";

export function goalToCourse(
  goal: UnfoldGoalStatus,
  opts: { now: number; generatedFrom?: "generate" | "template"; level?: string; duration?: string },
): Course {
  const steps = (goal.steps ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const lessons: Lesson[] = steps.map(stepToLesson);
  const modules: Module[] = lessons.length
    ? [newModule({ title: DEFAULT_MODULE_TITLE, lessons })]
    : [];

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

function stepToLesson(step: UnfoldStep): Lesson {
  const resources = (step.resources ?? []).map(toResource).filter((r): r is Resource => r !== null);
  return newLesson({
    title: step.title,
    description: step.description ?? undefined,
    type: undefined, // UnfoldIt step type is not always present on read; left to the editor.
    resources: resources.length ? resources : undefined,
    meta: enrichmentOf(step),
  });
}

const RESOURCE_KINDS: ResourceKind[] = ["video", "article", "doc", "other"];

function toResource(r: UnfoldResource): Resource | null {
  const url = (r.url ?? "").trim();
  if (!url || !r.title) return null; // a resource with no link is not usable
  return {
    id: r.id,
    title: r.title,
    url,
    kind: normalizeKind(r.resourceType),
    source: r.source ?? undefined,
    thumbnail: r.thumbnail ?? undefined,
    note: r.note ?? undefined,
    completed: r.isCompleted ?? false,
  };
}

function normalizeKind(raw?: string | null): ResourceKind {
  const k = (raw ?? "").toLowerCase();
  return (RESOURCE_KINDS as string[]).includes(k) ? (k as ResourceKind) : "other";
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
