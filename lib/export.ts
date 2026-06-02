// Serialize and parse the internal Course. Pure, client-safe, no API calls.
// Closes the loop: Goal -> Generated -> Edited -> Exported -> re-Imported.
import { Course, Module, Lesson, COURSE_SCHEMA_VERSION, newCourse, newModule, newLesson, LessonType } from "./course";

const LESSON_TYPES: LessonType[] = ["research", "work", "decision", "verification"];

// ---- Markdown --------------------------------------------------------------

export function toMarkdown(course: Course): string {
  const out: string[] = [];
  out.push(`# ${course.title || "Untitled course"}`);
  out.push("");

  const facts = [course.level && `**Level:** ${course.level}`, course.duration && `**Duration:** ${course.duration}`].filter(Boolean);
  if (facts.length) {
    out.push(facts.join("  ·  "));
    out.push("");
  }
  if (course.description) {
    out.push(course.description);
    out.push("");
  }

  course.modules.forEach((m, mi) => {
    out.push(`## ${mi + 1}. ${m.title || "Untitled module"}`);
    if (m.description) {
      out.push("");
      out.push(m.description);
    }
    out.push("");
    m.lessons.forEach((l) => {
      const tag = l.type ? ` _(${l.type})_` : "";
      out.push(`- **${l.title || "Untitled lesson"}**${tag}`);
      if (l.description) out.push(`  ${l.description}`);
    });
    out.push("");
  });

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

// ---- JSON ------------------------------------------------------------------

export function toJSON(course: Course): string {
  return JSON.stringify(course, null, 2);
}

export class ImportError extends Error {}

// Parse + validate exported Course JSON for re-import. Validates schemaVersion
// (the switch is the upgrade hook for future versions), checks the shape, and
// regenerates ids/timestamps so the imported course is a fresh draft.
export function fromJSON(text: string, now: number): Course {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ImportError("That file is not valid JSON.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new ImportError("Expected a course object at the top level.");
  }
  const raw = parsed as Record<string, unknown>;

  const version = raw.schemaVersion;
  if (typeof version !== "number") {
    throw new ImportError("Missing schemaVersion. This does not look like a Course Creator export.");
  }
  if (version > COURSE_SCHEMA_VERSION) {
    throw new ImportError(`This file uses schema version ${version}, which is newer than this app supports (${COURSE_SCHEMA_VERSION}).`);
  }
  // version === COURSE_SCHEMA_VERSION (and any older versions, once they exist,
  // would be migrated here before normalisation).

  if (typeof raw.title !== "string" || !Array.isArray(raw.modules)) {
    throw new ImportError("Course is missing a title or modules array.");
  }

  const modules: Module[] = (raw.modules as unknown[]).map((m) => normalizeModule(m));

  return newCourse({
    now,
    title: raw.title,
    description: typeof raw.description === "string" ? raw.description : undefined,
    level: typeof raw.level === "string" ? raw.level : undefined,
    duration: typeof raw.duration === "string" ? raw.duration : undefined,
    modules,
    meta: {
      createdAt: now,
      updatedAt: now,
      generatedFrom: undefined,
      sourceGoalId: undefined,
      enrichment: isRecord(raw.meta) && isRecord(raw.meta.enrichment) ? (raw.meta.enrichment as Record<string, unknown>) : undefined,
    },
  });
}

function normalizeModule(value: unknown): Module {
  const m = isRecord(value) ? value : {};
  const lessons = Array.isArray(m.lessons) ? (m.lessons as unknown[]).map(normalizeLesson) : [];
  return newModule({
    title: typeof m.title === "string" ? m.title : "",
    description: typeof m.description === "string" ? m.description : undefined,
    lessons,
    meta: isRecord(m.meta) ? (m.meta as Module["meta"]) : undefined,
  });
}

function normalizeLesson(value: unknown): Lesson {
  const l = isRecord(value) ? value : {};
  const type = typeof l.type === "string" && (LESSON_TYPES as string[]).includes(l.type) ? (l.type as LessonType) : undefined;
  return newLesson({
    title: typeof l.title === "string" ? l.title : "",
    description: typeof l.description === "string" ? l.description : undefined,
    type,
    meta: isRecord(l.meta) ? (l.meta as Lesson["meta"]) : undefined,
  });
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
