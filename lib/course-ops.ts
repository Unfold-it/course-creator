// Pure, id-addressable operations over the Course model. Every editor mutation
// and every future AI-assisted action (regenerate module, expand lesson, etc.)
// goes through these functions, so new capabilities are additive and never
// require reshaping the Course model. All functions are pure: they return a new
// Course and never mutate the input. Timestamps are passed in by the caller.
import { Course, Module, Lesson, newModule, newLesson, touch } from "./course";

function withModules(course: Course, modules: Module[], now: number): Course {
  return touch({ ...course, modules }, now);
}

// ---- Course-level ----------------------------------------------------------

export function updateCourseMeta(
  course: Course,
  patch: Partial<Pick<Course, "title" | "description" | "level" | "duration">>,
  now: number,
): Course {
  return touch({ ...course, ...patch }, now);
}

// ---- Modules ---------------------------------------------------------------

export function addModule(course: Course, partial: Partial<Module>, now: number): Course {
  return withModules(course, [...course.modules, newModule(partial)], now);
}

export function updateModule(course: Course, moduleId: string, patch: Partial<Omit<Module, "id" | "lessons">>, now: number): Course {
  return withModules(
    course,
    course.modules.map((m) => (m.id === moduleId ? { ...m, ...patch } : m)),
    now,
  );
}

// Replace a whole module in place (preserving position). Used by AI actions
// like "regenerate this module" which produce a fresh Module via mapping.
export function replaceModule(course: Course, moduleId: string, next: Module, now: number): Course {
  return withModules(
    course,
    course.modules.map((m) => (m.id === moduleId ? { ...next, id: moduleId } : m)),
    now,
  );
}

export function removeModule(course: Course, moduleId: string, now: number): Course {
  return withModules(course, course.modules.filter((m) => m.id !== moduleId), now);
}

export function reorderModules(course: Course, fromIndex: number, toIndex: number, now: number): Course {
  return withModules(course, move(course.modules, fromIndex, toIndex), now);
}

// ---- Lessons ---------------------------------------------------------------

function mapModule(course: Course, moduleId: string, fn: (m: Module) => Module, now: number): Course {
  return withModules(
    course,
    course.modules.map((m) => (m.id === moduleId ? fn(m) : m)),
    now,
  );
}

export function addLesson(course: Course, moduleId: string, partial: Partial<Lesson>, now: number): Course {
  return mapModule(course, moduleId, (m) => ({ ...m, lessons: [...m.lessons, newLesson(partial)] }), now);
}

// Insert several lessons at once (e.g. an AI "expand lesson" producing children).
export function insertLessons(course: Course, moduleId: string, index: number, lessons: Partial<Lesson>[], now: number): Course {
  return mapModule(course, moduleId, (m) => {
    const created = lessons.map((l) => newLesson(l));
    const next = [...m.lessons];
    next.splice(clamp(index, 0, next.length), 0, ...created);
    return { ...m, lessons: next };
  }, now);
}

export function updateLesson(course: Course, moduleId: string, lessonId: string, patch: Partial<Omit<Lesson, "id">>, now: number): Course {
  return mapModule(course, moduleId, (m) => ({
    ...m,
    lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l)),
  }), now);
}

export function replaceLesson(course: Course, moduleId: string, lessonId: string, next: Lesson, now: number): Course {
  return mapModule(course, moduleId, (m) => ({
    ...m,
    lessons: m.lessons.map((l) => (l.id === lessonId ? { ...next, id: lessonId } : l)),
  }), now);
}

export function removeLesson(course: Course, moduleId: string, lessonId: string, now: number): Course {
  return mapModule(course, moduleId, (m) => ({ ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }), now);
}

export function reorderLessons(course: Course, moduleId: string, fromIndex: number, toIndex: number, now: number): Course {
  return mapModule(course, moduleId, (m) => ({ ...m, lessons: move(m.lessons, fromIndex, toIndex) }), now);
}

// ---- helpers ---------------------------------------------------------------

function move<T>(arr: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= arr.length) return arr;
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(clamp(to, 0, next.length), 0, item);
  return next;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}
