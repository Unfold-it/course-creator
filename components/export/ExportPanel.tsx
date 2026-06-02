"use client";

import { useRef, useState } from "react";
import { Button, Card } from "@/components/ui";
import { Course } from "@/lib/course";
import { toMarkdown, toJSON, fromJSON, ImportError } from "@/lib/export";

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slug(title: string): string {
  return (title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "course").slice(0, 60);
}

export function ExportPanel({ course, onImport }: { course: Course; onImport: (c: Course) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied((c) => (c === label ? null : c)), 1500);
    } catch {
      setError("Clipboard not available in this browser.");
    }
  };

  const handleFile = async (file: File) => {
    setError(null);
    try {
      const text = await file.text();
      const imported = fromJSON(text, Date.now());
      onImport(imported);
    } catch (e) {
      setError(e instanceof ImportError ? e.message : "Could not import that file.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const base = slug(course.title);

  return (
    <Card className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-100">Export</h3>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => copy("md", toMarkdown(course))}>
          {copied === "md" ? "Copied" : "Copy Markdown"}
        </Button>
        <Button variant="secondary" onClick={() => download(`${base}.md`, toMarkdown(course), "text/markdown")}>
          Download .md
        </Button>
        <Button variant="secondary" onClick={() => copy("json", toJSON(course))}>
          {copied === "json" ? "Copied" : "Copy JSON"}
        </Button>
        <Button variant="secondary" onClick={() => download(`${base}.json`, toJSON(course), "application/json")}>
          Download .json
        </Button>
        <Button variant="ghost" onClick={() => fileRef.current?.click()}>
          Import JSON
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </Card>
  );
}
