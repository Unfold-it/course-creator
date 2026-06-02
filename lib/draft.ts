// Local draft storage. In v1 the working course lives in the browser only:
// the editor autosaves here on every change and restores it on mount. This is
// deliberately the single source of truth so editing stays fast and offline,
// and so we ship without server-backed course persistence. A future server
// "My Courses" can layer on top without touching the Course model.
"use client";

import { Course, isCourse } from "./course";

const DRAFT_KEY = "course-creator:draft:v1";

export function saveDraft(course: Course): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(course));
  } catch {
    // Storage may be full or blocked (private mode); fail silently.
  }
}

export function loadDraft(): Course | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isCourse(parsed) ? (parsed as Course) : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
