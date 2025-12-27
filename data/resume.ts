export interface Experience {
  company: string;
  position: string;
  duration: string;
  description: string[];
}

export interface Education {
  institution: string;
  degree: string;
  duration: string;
}

export interface Skill {
  category: string;
  items: string[];
}

export interface ResumeData {
  googleDriveLink: string;
  lastUpdated?: string;
}

// Default link - will be overridden by JSON file if it exists
let defaultLink = "https://drive.google.com/file/d/YOUR_FILE_ID/view";

// Try to load from JSON file, fallback to default
let resumeData: ResumeData = {
  googleDriveLink: defaultLink,
  lastUpdated: new Date().toISOString(),
};

// Load from JSON file if available (for server-side)
if (typeof window === "undefined") {
  try {
    const fs = require("fs");
    const path = require("path");
    const jsonPath = path.join(process.cwd(), "data", "resume.json");
    if (fs.existsSync(jsonPath)) {
      const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
      resumeData = jsonData;
    }
  } catch (e) {
    // Use default if file doesn't exist
  }
}

export { resumeData };

// Function to reload data (for after updates)
export function reloadResumeData() {
  if (typeof window === "undefined") {
    try {
      const fs = require("fs");
      const path = require("path");
      const jsonPath = path.join(process.cwd(), "data", "resume.json");
      if (fs.existsSync(jsonPath)) {
        const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
        resumeData = jsonData;
      }
    } catch (e) {
      // Keep current data
    }
  }
}

