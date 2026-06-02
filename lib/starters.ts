// Bundled starter curricula for the "Start From Template" flow. Imported
// statically so they ship in the bundle (no runtime fs). Each is mapped into the
// internal Course model so the editor and exporters treat templates and
// generated courses identically.
import pythonDataAnalysis from "@/curricula/python-data-analysis.json";
import webAccessibility from "@/curricula/web-accessibility.json";
import personalFinance from "@/curricula/personal-finance.json";
import { Course, LessonType, newCourse, newModule, newLesson } from "./course";

const LESSON_TYPES: LessonType[] = ["research", "work", "decision", "verification"];

interface RawSubstep {
  title: string;
  description?: string;
  type?: string;
}
interface RawStep {
  title: string;
  description?: string;
  substeps?: RawSubstep[];
}
interface RawCurriculum {
  name: string;
  description?: string;
  estimatedWeeks?: number;
  targetAudience?: string;
  steps: RawStep[];
}

export interface Starter {
  id: string;
  name: string;
  description: string;
  raw: RawCurriculum | null; // null = blank
}

export const STARTERS: Starter[] = [
  { id: "blank", name: "Blank course", description: "Start from an empty course and build it yourself.", raw: null },
  starterFrom("python-data-analysis", pythonDataAnalysis as RawCurriculum),
  starterFrom("web-accessibility", webAccessibility as RawCurriculum),
  starterFrom("personal-finance", personalFinance as RawCurriculum),
];

function starterFrom(id: string, raw: RawCurriculum): Starter {
  return { id, name: raw.name, description: raw.description ?? "", raw };
}

// Build an internal Course from a starter selection.
export function starterToCourse(starter: Starter, now: number): Course {
  if (!starter.raw) {
    return newCourse({ now, title: "", modules: [], meta: { createdAt: now, updatedAt: now, generatedFrom: "template" } });
  }
  const raw = starter.raw;
  const modules = raw.steps.map((step) =>
    newModule({
      title: step.title,
      description: step.description,
      lessons: (step.substeps ?? []).map((sub) =>
        newLesson({
          title: sub.title,
          description: sub.description,
          type: sub.type && (LESSON_TYPES as string[]).includes(sub.type) ? (sub.type as LessonType) : undefined,
        }),
      ),
    }),
  );
  return newCourse({
    now,
    title: raw.name,
    description: raw.description,
    duration: raw.estimatedWeeks ? `${raw.estimatedWeeks} weeks` : undefined,
    modules,
    meta: { createdAt: now, updatedAt: now, generatedFrom: "template" },
  });
}
