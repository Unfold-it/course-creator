# Course Creator: Manual Testing Plan

A run-through to verify basic functionality. Expected results are taken from the
actual route handlers and components, so messages quoted below should match the
app verbatim. Check off each box as you go.

## 0. Setup

- [ ] `cd /home/vish/UnfoldIt/course-creator`
- [ ] `npm install` (only if `node_modules` is missing)
- [ ] Confirm `.env.local` has `SESSION_SECRET` (32+ chars). The server throws at
      startup if it is missing or too short.
- [ ] Have a real key ready: `unfold_sk_...` with scopes `goals:create` and
      `goals:read`.
- [ ] `npm run build` should pass (type-check + prod build, 15 routes).
- [ ] `npm run dev`, then open http://localhost:3000

Optional pre-flight (confirms the key and the base URL outside the UI):

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  https://api.unfoldit.com/api/v1/ext/goals/resource-categories \
  -H "Authorization: Bearer unfold_sk_YOURKEY"
```

200 means the key and host are good. If this 404s or hangs, the prod host is
likely `api.unfoldit.ai`; set `UNFOLD_API_URL=https://api.unfoldit.ai` in
`.env.local` and restart `npm run dev`. Confirming the correct prod host is one
of the open items.

---

## 1. Key connection (Settings)

Go to `/settings`.

- [ ] Connect with an empty field -> "Please paste your UnfoldIt API key."
- [ ] Connect with `not-a-key` -> "That does not look like an UnfoldIt key (it
      should start with unfold_sk_)." (rejected client-of-format before any
      network call)
- [ ] Connect with `unfold_sk_` + wrong characters (well-formed but invalid) ->
      "That API key was rejected by UnfoldIt." This proves the live validation
      call (`GET /goals/resource-categories`) actually fired.
- [ ] Connect with a valid key -> shows connected state; the key status badge in
      the nav flips to connected.
- [ ] Reload the page -> still connected (cookie persists; `/api/session/status`
      returns `connected: true`).
- [ ] Confirm the key is never exposed: open DevTools, check the `cc_session`
      cookie is httpOnly and the response of `/api/session/status` does not
      contain the key.
- [ ] Disconnect -> badge flips to not connected; reload confirms it stays
      disconnected.

If you have a key that is valid but lacks `goals:read`, connecting should show
"This key is missing the goals:read scope."

---

## 2. Guard paths (no key connected)

With the key disconnected, the generate/import/goal routes must refuse cleanly.

- [ ] In a fresh tab with no session, hit an API guard directly:
      `curl -i -X POST http://localhost:3000/api/generate -H 'Content-Type:
      application/json' -d '{"goal":"x"}'` -> `401` with
      `{"error":"not_connected", ...}`.
- [ ] Reconnect the key before continuing to the generate flow.

---

## 3. Generate with AI (the priority loop)

Go to `/create` and choose "Generate with AI" (`/create/generate`).

- [ ] Submit with an empty goal -> "A learning goal is required." (the
      `missing_goal` 400 from `/api/generate`).
- [ ] Enter a real goal, for example "Learn the basics of Postgres indexing",
      pick a Level and Duration, submit.
- [ ] Clarification review screen appears with questions returned by Tier 1
      (`POST /goals/unfold`, `autoRespond:false`). Verify questions render.
- [ ] Submit the clarification review (accepting agent answers is the default).
      This calls `/api/clarify` -> `POST /goals/{id}/clarify/submit-all`.
- [ ] Generation progress UI appears and polls every 3s (`usePollGoal`, cap ~3
      min / 60 polls). Watch the percent advance if `progress` is returned.
- [ ] On completion the app fetches the full goal (`GET /api/goals/{id}`), maps
      it via `goalToCourse()`, saves a local draft, and redirects to `/editor`.

Things to watch closely here (most likely to surface real-API mismatches):

- [ ] The editor shows modules (top-level steps) AND lessons (substeps). If
      modules appear but lessons are empty, the substeps are not inlined on the
      `GET /goals/{id}` read and `lib/mapping.ts` / `getGoal` needs adjustment.
      This is the single most likely place to need a fix.
- [ ] Module/lesson titles and descriptions are populated and sensible.
- [ ] If generation exceeds the poll cap you should see "Still generating. This
      is taking longer than usual." rather than a hang.

---

## 4. Start From Template

Go to `/create` and choose "Start From Template" (`/create/template`).

- [ ] Four options show: Blank course, plus python-data-analysis,
      web-accessibility, personal-finance.
- [ ] Pick "Blank course" -> editor opens with an empty, titleless course you
      can build by hand.
- [ ] Pick a real starter (for example python-data-analysis) -> editor opens
      pre-filled with that curriculum's modules and lessons, and a duration
      derived from `estimatedWeeks`.

Note: in v1 the template flow is fully local. `StarterPicker` maps the bundled
curriculum via `starterToCourse()` and saves a draft directly. It does NOT call
the network, so picking a template does not require a connected key.

The Tier 3 enrichment route (`/api/import` -> `POST /goals/import`,
`enrich:true`) exists but has no UI caller yet, so it is out of scope for this
manual run. To smoke-test it directly (with a key connected):

```bash
curl -i -X POST http://localhost:3000/api/import -H 'Content-Type: application/json' \
  --cookie "cc_session=PASTE_FROM_DEVTOOLS" -d '{"title":"","steps":[]}'
```

- [ ] Empty title -> "A course title is required."
- [ ] Title present but no modules -> "At least one module is required."

---

## 5. Editor

In `/editor` with a course loaded (from generate or template):

- [ ] Edit the course title, description, level, duration (CourseMeta). Changes
      stick.
- [ ] Add a module; edit its title/description; delete it.
- [ ] Reorder modules (move up/down) if controls are present.
- [ ] Add a lesson to a module; edit title/description; set a lesson type
      (research/work/decision/verification); delete it.
- [ ] Reorder lessons within a module.
- [ ] All edits flow through `lib/course-ops.ts`; nothing should throw in the
      console.

---

## 6. Draft persistence

- [ ] Make an edit, then reload `/editor`. The draft reloads from localStorage
      (autosave via `lib/draft.ts`).
- [ ] Open the same course in a second tab; confirm it reflects the saved draft.

---

## 7. Export

In the Export panel:

- [ ] Export Markdown. Verify headings (`# course`, `## N. module`), the
      level/duration line, bolded lessons with `_(type)_` tags, and descriptions.
- [ ] Export JSON. Verify it includes `schemaVersion: 1`, the full module/lesson
      tree, and any preserved `meta`/enrichment fields.

---

## 8. Import JSON round-trip

Using the JSON you just exported:

- [ ] Import the exported JSON -> a fresh draft loads with the same content
      (ids/timestamps are regenerated, so it is a new draft, not the same one).
- [ ] Import a non-JSON file -> "That file is not valid JSON."
- [ ] Import valid JSON with no `schemaVersion` -> "Missing schemaVersion. This
      does not look like a Course Creator export."
- [ ] Import JSON with `schemaVersion` bumped to `2` -> "This file uses schema
      version 2, which is newer than this app supports (1)."
- [ ] Import JSON missing `title` or `modules` -> "Course is missing a title or
      modules array."

---

## 9. Re-validation after key revocation (optional)

- [ ] While connected, if a key is revoked server-side, the next generate/poll
      call should surface "Your UnfoldIt API key was rejected..." (401 ->
      `key_invalid`) or, during polling, "Your key is no longer connected."

---

## What to capture if something breaks

For any failure, note: the step number, the on-screen message, the failing
network request (path, status, response body from the Network tab), and any
console error. The error envelope (`lib/http.ts`) tags each failure
(`not_connected` / `key_invalid` / `scope_missing` / `timeout` /
`unfold_error`), so the response body's `error` field tells you which branch
fired.
