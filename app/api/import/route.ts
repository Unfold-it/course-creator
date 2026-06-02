import { NextResponse } from "next/server";
import { requireKey } from "@/lib/session";
import { unfoldClient } from "@/lib/unfold";
import { buildMetadata } from "@/lib/metadata";
import { errorResponse } from "@/lib/http";

interface ImportBody {
  title: string;
  description?: string;
  steps: { title: string; description?: string; substeps?: { title: string; description?: string; type?: string }[] }[];
  requestId?: string;
}

export async function POST(req: Request) {
  try {
    const apiKey = await requireKey();
    const body = (await req.json()) as ImportBody;

    if (!body.title || !body.title.trim()) {
      return NextResponse.json({ error: "missing_title", message: "A course title is required." }, { status: 400 });
    }
    if (!Array.isArray(body.steps) || body.steps.length === 0) {
      return NextResponse.json({ error: "missing_steps", message: "At least one module is required." }, { status: 400 });
    }

    const result = await unfoldClient(apiKey).importPlan({
      title: body.title.trim(),
      description: body.description,
      steps: body.steps,
      metadata: buildMetadata("template"),
      requestId: body.requestId,
    });

    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
