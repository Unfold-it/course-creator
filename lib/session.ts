// Encrypted, httpOnly cookie session that stores each user's UnfoldIt API key.
// The key only ever exists inside this cookie (sealed by iron-session) and in
// server-route memory. It is never sent to the browser after the initial paste.
import "server-only";
import { getIronSession, type IronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export interface KeySession {
  apiKey?: string;
  connectedAt?: number;
}

const password = process.env.SESSION_SECRET;
if (!password || password.length < 32) {
  // Fail fast at module load: a weak/missing secret would silently disable
  // cookie encryption, which is unacceptable for a secret-bearing cookie.
  throw new Error(
    "SESSION_SECRET is missing or shorter than 32 characters. Set it in .env.local (generate with `openssl rand -base64 32`).",
  );
}

export const sessionOptions: SessionOptions = {
  password,
  cookieName: "cc_session",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
};

export async function getSession(): Promise<IronSession<KeySession>> {
  const cookieStore = await cookies();
  return getIronSession<KeySession>(cookieStore, sessionOptions);
}

export class NotConnectedError extends Error {
  constructor() {
    super("not_connected");
    this.name = "NotConnectedError";
  }
}

// Resolve the API key for a request, or throw NotConnectedError.
export async function requireKey(): Promise<string> {
  const session = await getSession();
  if (!session.apiKey) throw new NotConnectedError();
  return session.apiKey;
}
