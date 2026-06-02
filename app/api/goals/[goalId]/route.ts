import { NextResponse } from "next/server";
import { requireKey } from "@/lib/session";
import { unfoldClient } from "@/lib/unfold";
import { errorResponse } from "@/lib/http";

// Full goal fetch, including steps, used once generation completes to build the
// Course. Returns the raw UnfoldIt goal; the client maps it via lib/mapping.ts.
export async function GET(_req: Request, { params }: { params: Promise<{ goalId: string }> }) {
  try {
    const apiKey = await requireKey();
    const { goalId } = await params;
    const goal = await unfoldClient(apiKey).getGoal(goalId);
    return NextResponse.json(goal);
  } catch (err) {
    return errorResponse(err);
  }
}
