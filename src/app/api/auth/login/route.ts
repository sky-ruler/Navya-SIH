import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, validateAadhaar, normalizeAadhaar, maskAadhaar } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const { aadhaar, password } = body;

  if (!aadhaar || !password) {
    return NextResponse.json({ error: "Aadhaar number and password are required." }, { status: 400 });
  }

  const cleanAadhaar = normalizeAadhaar(aadhaar);
  if (!validateAadhaar(cleanAadhaar)) {
    return NextResponse.json({ error: "Invalid Aadhaar number format." }, { status: 400 });
  }

  // Find all users with an aadhaarHash set, then compare
  const users = await prisma.user.findMany({
    where: { aadhaarHash: { not: null } },
    select: { id: true, name: true, role: true, aadhaarHash: true, passwordHash: true },
  });

  let matchedUser: typeof users[0] | null = null;
  for (const u of users) {
    if (u.aadhaarHash && await bcrypt.compare(cleanAadhaar, u.aadhaarHash)) {
      matchedUser = u;
      break;
    }
  }

  if (!matchedUser) {
    return NextResponse.json({ error: "No account found with this Aadhaar number." }, { status: 401 });
  }

  if (!matchedUser.passwordHash || !await bcrypt.compare(password, matchedUser.passwordHash)) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  await createSession({
    userId: matchedUser.id,
    name: matchedUser.name,
    role: matchedUser.role,
    aadhaarLast4: cleanAadhaar.slice(-4),
  });

  return NextResponse.json({
    message: "Login successful.",
    user: {
      id: matchedUser.id,
      name: matchedUser.name,
      role: matchedUser.role,
      aadhaar: maskAadhaar(cleanAadhaar),
    },
  });
}
