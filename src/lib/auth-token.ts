// Shared by the proxy and server code: no Next.js request APIs in here.
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "kg_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const DEV_PASSWORD = "kathagora";

export function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (password) return password;
  if (process.env.NODE_ENV === "development") return DEV_PASSWORD;
  return null;
}

async function sha256(input: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input),
  );
  return new Uint8Array(digest);
}

async function getSigningKey(): Promise<Uint8Array | null> {
  const secret = process.env.SESSION_SECRET;
  if (secret) return sha256(`kathagora:secret:${secret}`);
  const password = getAdminPassword();
  if (!password) return null;
  return sha256(`kathagora:session:${password}`);
}

export async function signSessionToken(): Promise<string> {
  const key = await getSigningKey();
  if (!key) throw new Error("ADMIN_PASSWORD is not configured.");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key);
}

export async function verifySessionToken(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;
  const key = await getSigningKey();
  if (!key) return false;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

/** Constant-time comparison of two strings via their SHA-256 digests. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}
