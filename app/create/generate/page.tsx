import { GenerateFlow } from "@/components/generate/GenerateFlow";

export default function GeneratePage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-100">Generate with AI</h1>
      <p className="mt-1 text-sm text-slate-400">
        Describe your goal. You will review a few clarifying questions, then land in the editor.
      </p>
      <div className="mt-6">
        <GenerateFlow />
      </div>
    </div>
  );
}
