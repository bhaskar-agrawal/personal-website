export interface AboutData {
  content: string; // Markdown or HTML content
  lastUpdated?: string;
}

// Default content - will be overridden by JSON file if it exists
let defaultContent = `# About Me

Welcome to my personal website! This is where I share my thoughts, projects, and experiences.

You can edit this content by logging in with bhaskarag.123@gmail.com at the /about/edit page.`;

// Try to load from JSON file, fallback to default
let aboutData: AboutData = {
  content: defaultContent,
  lastUpdated: new Date().toISOString(),
};

// Load from JSON file if available (for server-side)
if (typeof window === "undefined") {
  try {
    const fs = require("fs");
    const path = require("path");
    const jsonPath = path.join(process.cwd(), "data", "about.json");
    if (fs.existsSync(jsonPath)) {
      const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
      aboutData = jsonData;
    }
  } catch (e) {
    // Use default if file doesn't exist
  }
}

export { aboutData };

// Function to reload data (for after updates)
export function reloadAboutData() {
  if (typeof window === "undefined") {
    try {
      const fs = require("fs");
      const path = require("path");
      const jsonPath = path.join(process.cwd(), "data", "about.json");
      if (fs.existsSync(jsonPath)) {
        const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
        aboutData = jsonData;
      }
    } catch (e) {
      // Keep current data
    }
  }
}

