"use client";

import { Field, TextArea, TextInput } from "@/components/ui";
import { Course } from "@/lib/course";

export function CourseMetaEditor({
  course,
  onChange,
}: {
  course: Course;
  onChange: (patch: Partial<Pick<Course, "title" | "description" | "level" | "duration">>) => void;
}) {
  return (
    <div className="card space-y-4 p-5">
      <Field label="Course title" required>
        <TextInput value={course.title} onChange={(e) => onChange({ title: e.target.value })} placeholder="Course title" />
      </Field>
      <Field label="Description">
        <TextArea value={course.description ?? ""} onChange={(e) => onChange({ description: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Level">
          <TextInput value={course.level ?? ""} onChange={(e) => onChange({ level: e.target.value })} placeholder="e.g. Beginner" />
        </Field>
        <Field label="Duration">
          <TextInput value={course.duration ?? ""} onChange={(e) => onChange({ duration: e.target.value })} placeholder="e.g. 4 weeks" />
        </Field>
      </div>
    </div>
  );
}
