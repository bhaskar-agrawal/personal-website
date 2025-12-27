import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import { join } from "path";
import { validateSessionToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const sessionToken = authHeader.substring(7);
    
    // Validate session token
    if (!validateSessionToken(sessionToken)) {
      return NextResponse.json(
        { error: "Invalid or expired session. Please login again." },
        { status: 401 }
      );
    }

    const { instagram, linkedin, x, email } = await request.json();

    // Save to JSON file
    const filePath = join(process.cwd(), "data", "social.json");
    const socialData = {
      instagram: instagram || "",
      linkedin: linkedin || "",
      x: x || "",
      email: email || "",
      lastUpdated: new Date().toISOString(),
    };

    await writeFile(filePath, JSON.stringify(socialData, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      message: "Social links updated",
    });
  } catch (error) {
    console.error("Error updating social links:", error);
    return NextResponse.json(
      { error: "Failed to update social links" },
      { status: 500 }
    );
  }
}

