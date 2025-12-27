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

    const { content } = await request.json();

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Invalid content" },
        { status: 400 }
      );
    }

    // Save to JSON file
    const filePath = join(process.cwd(), "data", "about.json");
    const aboutData = {
      content,
      lastUpdated: new Date().toISOString(),
    };

    await writeFile(filePath, JSON.stringify(aboutData, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      message: "About content updated",
    });
  } catch (error) {
    console.error("Error updating about:", error);
    return NextResponse.json(
      { error: "Failed to update content" },
      { status: 500 }
    );
  }
}

