import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "navya-secret-key-change-in-production"
);

const COOKIE = "navya_session";

export interface SessionPayload {
  userId: string;
  name: string;
  role: string;
  aadhaarLast4: string;
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE);
}

// Validate Aadhaar format — 12 digits, not all same digit
export function validateAadhaar(aadhaar: string): boolean {
  const digits = aadhaar.replace(/\s|-/g, "");
  if (!/^\d{12}$/.test(digits)) return false;
  if (/^(\d)\1{11}$/.test(digits)) return false; // all same digit
  if (digits.startsWith("0") || digits.startsWith("1")) return false; // UIDAI rule
  return true;
}

export function normalizeAadhaar(aadhaar: string): string {
  return aadhaar.replace(/\s|-/g, "");
}

export function maskAadhaar(aadhaar: string): string {
  const d = normalizeAadhaar(aadhaar);
  return `XXXX-XXXX-${d.slice(-4)}`;
}
