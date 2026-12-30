export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ clientId: process.env.GOOGLE_CLIENT_ID ?? "" });
}

export async function POST(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return Response.json({ error: "Google sign-in is not configured yet." }, { status: 503 });
  }

  let credential: unknown;
  try {
    ({ credential } = await request.json());
  } catch {
    return Response.json({ error: "A Google credential is required." }, { status: 400 });
  }
  if (typeof credential !== "string" || credential.length > 8192) {
    return Response.json({ error: "The Google credential is invalid." }, { status: 400 });
  }

  try {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, {
      cache: "no-store",
    });
    if (!response.ok) return Response.json({ error: "Google could not verify this sign-in." }, { status: 401 });
    const profile = await response.json() as { aud?: string; sub?: string; email?: string; name?: string; picture?: string; email_verified?: string };
    if (profile.aud !== clientId || !profile.sub || profile.email_verified !== "true") {
      return Response.json({ error: "The Google sign-in could not be verified." }, { status: 401 });
    }
    return Response.json({ user: { id: profile.sub, email: profile.email, name: profile.name, picture: profile.picture } });
  } catch {
    return Response.json({ error: "Google sign-in is temporarily unavailable." }, { status: 502 });
  }
}
