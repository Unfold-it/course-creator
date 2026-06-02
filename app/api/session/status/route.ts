import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// Returns only whether a key is connected. Never returns the key itself.
export async function GET() {
  const session = await getSession();
  return NextResponse.json({ connected: !!session.apiKey, connectedAt: session.connectedAt ?? null });
}
