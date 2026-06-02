import { NextResponse } from "next/server";
import { requireKey } from "@/lib/session";
import { unfoldClient } from "@/lib/unfold";
import { errorResponse } from "@/lib/http";

// Lightweight poll target during async generation. Returns only the generation
// status so the client can decide when to fetch the full goal.
export async function GET(_req: Request, { params }: { params: Promise<{ goalId: string }> }) {
  try {
    const apiKey = await requireKey();
    const { goalId } = await params;
    const goal = await unfoldClient(apiKey).getGoal(goalId);
    return NextResponse.json({
      goalId: goal.goalId,
      planGenerationStatus: goal.planGenerationStatus,
      progress: goal.progress ?? null,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
