import { NextResponse } from "next/server";
import { requireKey } from "@/lib/session";
import { unfoldClient } from "@/lib/unfold";
import { errorResponse } from "@/lib/http";

interface ClarifyBody {
  goalId: string;
  answers?: Record<string, unknown>;
  acceptAgentAnswers?: boolean;
}

export async function POST(req: Request) {
  try {
    const apiKey = await requireKey();
    const body = (await req.json()) as ClarifyBody;

    if (!body.goalId) {
      return NextResponse.json({ error: "missing_goal_id", message: "goalId is required." }, { status: 400 });
    }

    const result = await unfoldClient(apiKey).submitClarification(body.goalId, {
      answers: body.answers,
      acceptAgentAnswers: body.acceptAgentAnswers ?? true,
    });

    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
