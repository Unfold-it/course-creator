import { NextResponse } from "next/server";
import { requireKey } from "@/lib/session";
import { unfoldClient } from "@/lib/unfold";
import { buildMetadata } from "@/lib/metadata";
import { errorResponse } from "@/lib/http";

interface GenerateBody {
  goal: string;
  level?: string;
  duration?: string;
  advanced?: {
    description?: string;
    techStack?: string[];
    successCriteria?: string;
    constraints?: string;
    industry?: string;
    additionalNotes?: string;
  };
  requestId?: string;
}

export async function POST(req: Request) {
  try {
    const apiKey = await requireKey();
    const body = (await req.json()) as GenerateBody;

    if (!body.goal || !body.goal.trim()) {
      return NextResponse.json({ error: "missing_goal", message: "A learning goal is required." }, { status: 400 });
    }

    const adv = body.advanced ?? {};
    const result = await unfoldClient(apiKey).createGoal({
      title: body.goal.trim(),
      description: adv.description,
      context: {
        experienceLevel: body.level,
        timeline: body.duration,
        techStack: adv.techStack?.length ? adv.techStack : undefined,
        successCriteria: adv.successCriteria,
        constraints: adv.constraints,
        industry: adv.industry,
        additionalNotes: adv.additionalNotes,
      },
      metadata: buildMetadata("generate"),
      requestId: body.requestId,
    });

    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
