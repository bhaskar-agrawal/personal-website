export interface SocialLinks {
  instagram?: string;
  linkedin?: string;
  x?: string; // X (formerly Twitter)
  email?: string;
  lastUpdated?: string;
}

// Default links - will be overridden by JSON file if it exists
let defaultLinks: SocialLinks = {
  instagram: "",
  linkedin: "",
  x: "",
  email: "",
  lastUpdated: new Date().toISOString(),
};

// Try to load from JSON file, fallback to default
let socialLinks: SocialLinks = { ...defaultLinks };

// Load from JSON file if available (for server-side)
if (typeof window === "undefined") {
  try {
    const fs = require("fs");
    const path = require("path");
    const jsonPath = path.join(process.cwd(), "data", "social.json");
    if (fs.existsSync(jsonPath)) {
      const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
      socialLinks = jsonData;
    }
  } catch (e) {
    // Use default if file doesn't exist
  }
}

export { socialLinks };

// Function to reload data (for after updates)
export function reloadSocialLinks() {
  if (typeof window === "undefined") {
    try {
      const fs = require("fs");
      const path = require("path");
      const jsonPath = path.join(process.cwd(), "data", "social.json");
      if (fs.existsSync(jsonPath)) {
        const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
        socialLinks = jsonData;
      }
    } catch (e) {
      // Keep current data
    }
  }
}

