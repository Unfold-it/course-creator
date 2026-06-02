import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { unfoldClient, UnfoldError } from "@/lib/unfold";

export async function POST(req: Request) {
  let apiKey = "";
  try {
    const body = (await req.json()) as { apiKey?: string };
    apiKey = (body.apiKey ?? "").trim();
  } catch {
    return NextResponse.json({ error: "bad_request", message: "Expected a JSON body with an apiKey." }, { status: 400 });
  }

  if (!apiKey) {
    return NextResponse.json({ error: "missing_key", message: "Please paste your UnfoldIt API key." }, { status: 400 });
  }
  if (!apiKey.startsWith("unfold_sk_")) {
    return NextResponse.json(
      { error: "bad_format", message: "That does not look like an UnfoldIt key (it should start with unfold_sk_)." },
      { status: 400 },
    );
  }

  // Validate the key against the live API with a cheap, read-scoped call.
  try {
    await unfoldClient(apiKey).getResourceCategories();
  } catch (err) {
    if (err instanceof UnfoldError && err.status === 401) {
      return NextResponse.json({ error: "invalid_key", message: "That API key was rejected by UnfoldIt." }, { status: 400 });
    }
    if (err instanceof UnfoldError && err.status === 403) {
      return NextResponse.json({ error: "scope_missing", message: "This key is missing the goals:read scope." }, { status: 400 });
    }
    return NextResponse.json(
      { error: "validation_failed", message: "Could not validate the key against UnfoldIt. Try again." },
      { status: 502 },
    );
  }

  const session = await getSession();
  session.apiKey = apiKey;
  session.connectedAt = Date.now();
  await session.save();

  // Never echo the key back.
  return NextResponse.json({ connected: true, connectedAt: session.connectedAt });
}
