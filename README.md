# Course Creator

Turn any learning goal into a structured, editable, exportable course. Powered by the [UnfoldIt](https://unfoldit.com) API.

Course Creator is a small, open-source web app built around one loop:

```
Learning goal  ->  Generated course  ->  Course editing  ->  Export
```

You describe what you want to learn, UnfoldIt drafts a structured course (modules and lessons), you refine it in a live editor, and you export it as Markdown or JSON. You can also start from a bundled curriculum template instead of generating from scratch.

## Features

- **Generate with AI.** Enter a goal plus your experience level and target duration. Review a few clarifying questions (pre-answered by UnfoldIt, with confidence hints), then get a full course.
- **Start From Template.** Begin from a ready-made curriculum or a blank course and customize it.
- **Live editor.** Add, remove, reorder, and edit modules and lessons. Everything autosaves to your browser.
- **Export.** Copy or download the course as Markdown or JSON. Exported JSON can be re-imported later.
- **Bring your own key.** Each user connects their own UnfoldIt API key. The key is stored only in an encrypted, httpOnly cookie and never reaches the browser after you paste it.

## Requirements

- Node.js 18.17+
- An UnfoldIt API key with the `goals:create` and `goals:read` scopes. Create one at app.unfoldit.com under **Organization → API Keys**.

## Getting started

```bash
git clone <your-fork-url> course-creator
cd course-creator
npm install

cp .env.example .env.local
# Set a session secret used to encrypt the key cookie:
#   openssl rand -base64 32
# Paste the result as SESSION_SECRET in .env.local

npm run dev
```

Open http://localhost:3000, go to **Settings**, and connect your UnfoldIt API key. Then head to **Create**.

## How the API key is handled

- You paste your key once in Settings.
- The server validates it against UnfoldIt, then seals it into an encrypted httpOnly cookie ([iron-session](https://github.com/vvo/iron-session)).
- Only Next.js server routes read the key from the cookie to call UnfoldIt. It is never sent back to the browser and never logged.
- `SESSION_SECRET` (32+ chars) is the only required environment variable. There is no shared `UNFOLD_API_KEY`.

Editing and exporting work without a key; only AI generation requires one.

## Project structure

```
app/            Next.js App Router pages and API routes
  api/          session (connect/disconnect/status), generate, clarify, import, goals
  create/       chooser, generate flow, template flow
  editor/       the course editor + export
components/      UI primitives, generate flow, template picker, editor, export
lib/
  course.ts     the internal Course model (independent of UnfoldIt types)
  course-ops.ts pure operations over the Course model
  mapping.ts    the only translation between UnfoldIt shapes and the Course model
  unfold.ts     per-user UnfoldIt API client factory
  session.ts    encrypted-cookie key session
  export.ts     Markdown / JSON export and JSON import
  draft.ts      local (browser) draft storage
curricula/       bundled starter templates
```

The **Course model** (`lib/course.ts`) is the spine of the app and is deliberately independent of UnfoldIt's API types, so the editor, exporters, and any future source all share one shape. It carries a `schemaVersion` for export compatibility and preserves UnfoldIt enrichment metadata even when the UI does not display it.

## License

MIT
