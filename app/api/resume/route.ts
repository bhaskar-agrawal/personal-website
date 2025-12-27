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

    const { googleDriveLink } = await request.json();

    if (!googleDriveLink || typeof googleDriveLink !== "string" || !googleDriveLink.trim()) {
      return NextResponse.json(
        { error: "Invalid Google Drive link" },
        { status: 400 }
      );
    }

    // Save to JSON file
    const filePath = join(process.cwd(), "data", "resume.json");
    const resumeData = {
      googleDriveLink: googleDriveLink.trim(),
      lastUpdated: new Date().toISOString(),
    };

    await writeFile(filePath, JSON.stringify(resumeData, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      message: "Resume link updated",
    });
  } catch (error) {
    console.error("Error updating resume:", error);
    return NextResponse.json(
      { error: "Failed to update resume link" },
      { status: 500 }
    );
  }
}

