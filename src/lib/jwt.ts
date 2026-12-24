// src/lib/jwt.ts
import { SignJWT, type JWTPayload } from "jose";

let cachedSecretBytes: Uint8Array | null = null;
let cachedSecretString: string | null = null;

export function getJwtSecretString(): string {
  if (cachedSecretString) return cachedSecretString;

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }

  cachedSecretString = secret;
  return secret;
}

export function getJwtSecret(): Uint8Array {
  if (cachedSecretBytes) return cachedSecretBytes;

  const secret = getJwtSecretString();
  cachedSecretBytes = new TextEncoder().encode(secret);
  return cachedSecretBytes;
}

/** Access token үүсгэнэ (HS256). ttlSeconds: хүчинтэй байх хугацаа, секундээр. */
export async function signAccessToken(payload: object, ttlSeconds: number): Promise<string> {
  return new SignJWT(payload as JWTPayload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(getJwtSecret());
}
