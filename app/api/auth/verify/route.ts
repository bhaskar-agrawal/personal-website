import { NextRequest, NextResponse } from "next/server";
import { validateSessionToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { sessionToken } = await request.json();

    if (!sessionToken) {
      return NextResponse.json(
        { valid: false, error: "No session token provided" },
        { status: 400 }
      );
    }

    const isValid = validateSessionToken(sessionToken);

    return NextResponse.json({
      valid: isValid,
    });
  } catch (error) {
    return NextResponse.json(
      { valid: false, error: "Verification failed" },
      { status: 500 }
    );
  }
}

