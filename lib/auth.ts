// Authentication utilities

const ALLOWED_USERNAME = process.env.ADMIN_USERNAME || "bhaskar";
const ALLOWED_EMAIL = "bhaskarag.123@gmail.com";

// Constant-time string comparison to prevent timing attacks
function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export function validateCredentials(username: string, password: string): boolean {
  // All validation happens server-side - environment variables are NEVER exposed to client
  // process.env is only available on the server in Next.js
  const validUsername = process.env.ADMIN_USERNAME || "bhaskar";
  const validPassword = process.env.ADMIN_PASSWORD;
  
  if (!validPassword) {
    console.error("ADMIN_PASSWORD not set in environment variables");
    return false;
  }
  
  // Use constant-time comparison to prevent timing attacks
  const usernameMatch = constantTimeEquals(username, validUsername);
  const passwordMatch = constantTimeEquals(password, validPassword);
  
  return usernameMatch && passwordMatch;
}

export function isValidEmail(email: string): boolean {
  return email === ALLOWED_EMAIL;
}

export function validateSessionToken(sessionToken: string): boolean {
  if (!sessionToken) return false;
  
  try {
    // Decode the session token (it's base64 encoded username:timestamp)
    const decoded = Buffer.from(sessionToken, "base64").toString("utf-8");
    const [username, timestamp] = decoded.split(":");
    
    // Verify username matches
    const validUsername = process.env.ADMIN_USERNAME || "bhaskar";
    if (username !== validUsername) {
      return false;
    }
    
    // Check if token is not too old (24 hours)
    const tokenTime = parseInt(timestamp, 10);
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    if (now - tokenTime > maxAge) {
      return false;
    }
    
    return true;
  } catch (error) {
    return false;
  }
}

export function generateSessionToken(username: string): string {
  return Buffer.from(`${username}:${Date.now()}`).toString("base64");
}

