import { NextResponse } from "next/server";

export async function GET() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const configured = Boolean(
    projectId &&
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  );

  if (!configured) {
    return NextResponse.json(
      {
        ok: false,
        error: "Firebase env vars missing. Copy .env.example to .env.local.",
      },
      { status: 503 },
    );
  }

  let databaseReachable = false;

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)`;
    const response = await fetch(url, { method: "GET" });
    databaseReachable = response.ok || response.status === 401 || response.status === 403;
  } catch {
    databaseReachable = false;
  }

  return NextResponse.json({
    ok: configured && databaseReachable,
    projectId,
    database: "(default)",
    region: "asia-south1",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    databaseReachable,
  });
}
