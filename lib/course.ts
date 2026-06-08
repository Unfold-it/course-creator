// The internal Course model. This is the spine of the application and is
// deliberately INDEPENDENT of any UnfoldIt API response type. UnfoldIt shapes
// are translated into this model in lib/mapping.ts and never leak in here.
import { newId } from "./ids";

// v2: lessons gained an optional `resources` array (curated public learning
// links sourced from UnfoldIt). fromJSON migrates v1 -> v2 transparently
// (a v1 lesson simply has no resources).
export const COURSE_SCHEMA_VERSION = 2 as const;

export type LessonType = "research" | "work" | "decision" | "verification";

export type ResourceKind = "video" | "article" | "doc" | "other";

// A curated public learning resource (video, article, doc) attached to a
// lesson. `completed` is where MVP progress-tracking later hangs.
export interface Resource {
  id: string;
  title: string;
  url: string;
  kind?: ResourceKind;
  source?: string;        // youtube | github | generic | ...
  thumbnail?: string;
  note?: string;          // short "why this helps" blurb
  completed?: boolean;
}

// Enrichment metadata carried over from UnfoldIt (or future sources). It is
// preserved on export even when the v1 UI does not render it, so nothing is
// lost and future UI can surface it without a model change.
export interface EnrichmentMeta {
  durationEstimate?: string;
  complexity?: string;
  priority?: string;
  isCriticalPath?: boolean;
  isQuickWin?: boolean;
  confidence?: number;
  sourceStepId?: string;
  [key: string]: unknown;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  type?: LessonType;
  resources?: Resource[];
  meta?: EnrichmentMeta;
}

export interface Module {
  id: string;
  title: string;
  description?: string;
  lessons: Lesson[];
  meta?: EnrichmentMeta;
}

export interface CourseMeta {
  generatedFrom?: "generate" | "template";
  sourceGoalId?: string;
  createdAt: number;
  updatedAt: number;
  // Free-form enrichment captured at the course level (e.g. the originating goal).
  enrichment?: Record<string, unknown>;
}

export interface Course {
  schemaVersion: typeof COURSE_SCHEMA_VERSION;
  id: string;
  title: string;
  description?: string;
  level?: string;
  duration?: string;
  modules: Module[];
  meta?: CourseMeta;
}

// ---- Factories -------------------------------------------------------------

export function newLesson(partial: Partial<Lesson> = {}): Lesson {
  return {
    id: partial.id ?? newId(),
    title: partial.title ?? "",
    description: partial.description,
    type: partial.type,
    resources: partial.resources,
    meta: partial.meta,
  };
}

export function newModule(partial: Partial<Module> = {}): Module {
  return {
    id: partial.id ?? newId(),
    title: partial.title ?? "",
    description: partial.description,
    lessons: partial.lessons ?? [],
    meta: partial.meta,
  };
}

export function newCourse(partial: Partial<Course> & { now: number }): Course {
  const { now, ...rest } = partial;
  return {
    schemaVersion: COURSE_SCHEMA_VERSION,
    id: rest.id ?? newId(),
    title: rest.title ?? "",
    description: rest.description,
    level: rest.level,
    duration: rest.duration,
    modules: rest.modules ?? [],
    meta: {
      generatedFrom: rest.meta?.generatedFrom,
      sourceGoalId: rest.meta?.sourceGoalId,
      createdAt: rest.meta?.createdAt ?? now,
      updatedAt: rest.meta?.updatedAt ?? now,
      enrichment: rest.meta?.enrichment,
    },
  };
}

// Returns a shallow-cloned course with meta.updatedAt bumped. Callers pass the
// timestamp so this stays pure (no hidden Date.now()).
export function touch(course: Course, now: number): Course {
  return {
    ...course,
    meta: {
      createdAt: course.meta?.createdAt ?? now,
      updatedAt: now,
      generatedFrom: course.meta?.generatedFrom,
      sourceGoalId: course.meta?.sourceGoalId,
      enrichment: course.meta?.enrichment,
    },
  };
}

export function isCourse(value: unknown): value is Course {
  if (!value || typeof value !== "object") return false;
  const c = value as Partial<Course>;
  return (
    typeof c.title === "string" &&
    Array.isArray(c.modules) &&
    typeof c.schemaVersion === "number"
  );
}
