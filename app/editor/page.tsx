import { CourseEditor } from "@/components/editor/CourseEditor";

export default function EditorPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-100">Course editor</h1>
      <p className="mt-1 text-sm text-slate-400">Edit your course, then export it as Markdown or JSON.</p>
      <div className="mt-6">
        <CourseEditor />
      </div>
    </div>
  );
}
