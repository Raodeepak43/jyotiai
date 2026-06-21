export class AuthError extends Error {
  constructor(
    message: string,
    public status = 401,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

type DecodedFirebaseToken = {
  sub?: string;
  user_id?: string;
  aud?: string;
  iss?: string;
  exp?: number;
};

function decodeJwtPayload(token: string): DecodedFirebaseToken {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new AuthError("Malformed ID token");
  }

  try {
    const payload = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(payload) as DecodedFirebaseToken;
  } catch {
    throw new AuthError("Unable to decode ID token");
  }
}

function verifyDecodedToken(payload: DecodedFirebaseToken): string {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new AuthError("Server Firebase project is not configured", 500);
  }

  const uid = payload.sub ?? payload.user_id;
  if (!uid) {
    throw new AuthError("Token missing user id");
  }

  if (payload.aud !== projectId) {
    throw new AuthError("Token audience mismatch");
  }

  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  if (payload.iss !== expectedIssuer) {
    throw new AuthError("Token issuer mismatch");
  }

  if (!payload.exp || payload.exp * 1000 <= Date.now()) {
    throw new AuthError("Token expired");
  }

  return uid;
}

async function lookupTokenWithRestApi(token: string): Promise<string | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    return null;
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
    },
  );

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    users?: Array<{ localId?: string }>;
  };

  return data.users?.[0]?.localId ?? null;
}

export function extractBearerToken(request: Request): string {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new AuthError("Missing Authorization Bearer token");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new AuthError("Empty bearer token");
  }

  return token;
}

/** Verify Firebase ID token from Authorization header; returns uid or throws AuthError. */
export async function verifyIdToken(request: Request): Promise<string> {
  const token = extractBearerToken(request);

  const uidFromApi = await lookupTokenWithRestApi(token);
  if (uidFromApi) {
    return uidFromApi;
  }

  return verifyDecodedToken(decodeJwtPayload(token));
}
