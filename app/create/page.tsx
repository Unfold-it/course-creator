import Link from "next/link";

export default function CreatePage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-100">Create a course</h1>
      <p className="mt-1 text-sm text-slate-400">
        Turn a learning goal into a structured course you can edit and export.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <ChooserCard
          href="/create/generate"
          title="Generate with AI"
          body="Describe what you want to learn. UnfoldIt drafts a structured course; you review a few clarifying questions, then edit and export."
          cta="Start from a goal"
        />
        <ChooserCard
          href="/create/template"
          title="Start From Template"
          body="Begin from a ready-made curriculum (or a blank one), customize the modules and lessons, then export."
          cta="Browse templates"
        />
      </div>
    </div>
  );
}

function ChooserCard({ href, title, body, cta }: { href: string; title: string; body: string; cta: string }) {
  return (
    <Link
      href={href}
      className="card group flex flex-col p-6 transition-colors hover:border-brand/50"
    >
      <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
      <p className="mt-2 flex-1 text-sm text-slate-400">{body}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-soft">
        {cta}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="transition-transform group-hover:translate-x-0.5">
          <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
