import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, validateAadhaar, normalizeAadhaar, maskAadhaar } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, aadhaar, password, role, farmName, location, email } = body;

  // Validate required fields
  if (!name || !aadhaar || !password) {
    return NextResponse.json({ error: "Name, Aadhaar and password are required." }, { status: 400 });
  }

  // Validate Aadhaar format
  const cleanAadhaar = normalizeAadhaar(aadhaar);
  if (!validateAadhaar(cleanAadhaar)) {
    return NextResponse.json({ error: "Invalid Aadhaar number. Must be 12 digits and cannot start with 0 or 1." }, { status: 400 });
  }

  // Validate password strength
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  // Hash Aadhaar and password separately
  const aadhaarHash = await bcrypt.hash(cleanAadhaar, 12);
  const passwordHash = await bcrypt.hash(password, 12);

  // Generate email from Aadhaar last 4 if not provided
  const resolvedEmail = email || `user_${cleanAadhaar.slice(-4)}_${Date.now()}@navya.local`;

  try {
    // Check if Aadhaar already registered (compare against all hashes)
    const existingUsers = await prisma.user.findMany({
      where: { aadhaarHash: { not: null } },
      select: { id: true, aadhaarHash: true },
    });

    for (const u of existingUsers) {
      if (u.aadhaarHash && await bcrypt.compare(cleanAadhaar, u.aadhaarHash)) {
        return NextResponse.json({ error: "This Aadhaar number is already registered." }, { status: 409 });
      }
    }

    const user = await prisma.user.create({
      data: {
        name,
        username: resolvedEmail,
        email: resolvedEmail,
        role: (role?.toUpperCase() as any) ?? "FARMER",
        aadhaarHash,
        passwordHash,
        organization: farmName ?? null,
        location: location ?? null,
      },
    });

    await createSession({
      userId: user.id,
      name: user.name,
      role: user.role,
      aadhaarLast4: cleanAadhaar.slice(-4),
    });

    return NextResponse.json({
      message: "Account created successfully.",
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        aadhaar: maskAadhaar(cleanAadhaar),
      },
    }, { status: 201 });

  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Account already exists with these details." }, { status: 409 });
    }
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
