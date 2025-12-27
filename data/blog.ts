export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string; // Format: YYYY-MM-DD
  year: number;
  month: number;
  monthName: string;
}

// Try to load from JSON file, fallback to empty array
let blogPosts: BlogPost[] = [];

// Load from JSON file if available (for server-side)
if (typeof window === "undefined") {
  try {
    const fs = require("fs");
    const path = require("path");
    const jsonPath = path.join(process.cwd(), "data", "blog.json");
    if (fs.existsSync(jsonPath)) {
      const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
      blogPosts = jsonData;
    }
  } catch (e) {
    // Use empty array if file doesn't exist
    blogPosts = [];
  }
}

export { blogPosts };

// Helper functions
export function getBlogPostsByYear(year: number): BlogPost[] {
  return blogPosts.filter(post => post.year === year).sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getBlogPostsByYearAndMonth(year: number, month: number): BlogPost[] {
  return blogPosts
    .filter(post => post.year === year && post.month === month)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getAvailableYears(): number[] {
  const years = Array.from(new Set(blogPosts.map(post => post.year)));
  return years.sort((a, b) => b - a);
}

export function getAvailableMonths(year: number): { month: number; monthName: string }[] {
  const months = blogPosts
    .filter(post => post.year === year)
    .map(post => ({ month: post.month, monthName: post.monthName }));
  
  const uniqueMonths = Array.from(
    new Map(months.map(m => [m.month, m])).values()
  );
  
  return uniqueMonths.sort((a, b) => b.month - a.month);
}

export function getBlogPostById(id: string, posts: BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find(post => post.id === id);
}

