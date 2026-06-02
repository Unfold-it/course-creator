import { StarterPicker } from "@/components/template/StarterPicker";

export default function TemplatePage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-100">Start From Template</h1>
      <p className="mt-1 text-sm text-slate-400">
        Pick a starting point. You will customize the modules and lessons in the editor.
      </p>
      <div className="mt-6">
        <StarterPicker />
      </div>
    </div>
  );
}
