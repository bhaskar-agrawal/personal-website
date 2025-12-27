import { NextRequest, NextResponse } from "next/server";
import { writeFile, readFile } from "fs/promises";
import { join } from "path";
import { validateSessionToken } from "@/lib/auth";
import type { BlogPost } from "@/data/blog";

const BLOG_FILE = join(process.cwd(), "data", "blog.json");

async function loadBlogPosts(): Promise<BlogPost[]> {
  try {
    const content = await readFile(BLOG_FILE, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    // If file doesn't exist, return empty array
    return [];
  }
}

async function saveBlogPosts(posts: BlogPost[]): Promise<void> {
  await writeFile(BLOG_FILE, JSON.stringify(posts, null, 2), "utf-8");
}

// GET - Fetch all blog posts
export async function GET() {
  try {
    const posts = await loadBlogPosts();
    return NextResponse.json({ posts });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load blog posts" },
      { status: 500 }
    );
  }
}

// POST - Create new blog post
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
    if (!validateSessionToken(sessionToken)) {
      return NextResponse.json(
        { error: "Invalid or expired session. Please login again." },
        { status: 401 }
      );
    }

    const postData = await request.json();
    const { id, title, excerpt, content, date, year, month, monthName } = postData;

    if (!title || !excerpt || !content || !date) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const posts = await loadBlogPosts();
    const newPost: BlogPost = {
      id: id || `post-${Date.now()}`,
      title,
      excerpt,
      content,
      date,
      year,
      month,
      monthName,
    };

    posts.push(newPost);
    await saveBlogPosts(posts);

    return NextResponse.json({
      success: true,
      post: newPost,
    });
  } catch (error) {
    console.error("Error creating blog post:", error);
    return NextResponse.json(
      { error: "Failed to create blog post" },
      { status: 500 }
    );
  }
}

// PUT - Update existing blog post
export async function PUT(request: NextRequest) {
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
    if (!validateSessionToken(sessionToken)) {
      return NextResponse.json(
        { error: "Invalid or expired session. Please login again." },
        { status: 401 }
      );
    }

    const postData = await request.json();
    const { id, title, excerpt, content, date, year, month, monthName } = postData;

    if (!id || !title || !excerpt || !content || !date) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const posts = await loadBlogPosts();
    const index = posts.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Blog post not found" },
        { status: 404 }
      );
    }

    posts[index] = {
      id,
      title,
      excerpt,
      content,
      date,
      year,
      month,
      monthName,
    };

    await saveBlogPosts(posts);

    return NextResponse.json({
      success: true,
      post: posts[index],
    });
  } catch (error) {
    console.error("Error updating blog post:", error);
    return NextResponse.json(
      { error: "Failed to update blog post" },
      { status: 500 }
    );
  }
}

// DELETE - Delete blog post
export async function DELETE(request: NextRequest) {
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
    if (!validateSessionToken(sessionToken)) {
      return NextResponse.json(
        { error: "Invalid or expired session. Please login again." },
        { status: 401 }
      );
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Post ID is required" },
        { status: 400 }
      );
    }

    const posts = await loadBlogPosts();
    const filteredPosts = posts.filter((p) => p.id !== id);

    if (posts.length === filteredPosts.length) {
      return NextResponse.json(
        { error: "Blog post not found" },
        { status: 404 }
      );
    }

    await saveBlogPosts(filteredPosts);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Error deleting blog post:", error);
    return NextResponse.json(
      { error: "Failed to delete blog post" },
      { status: 500 }
    );
  }
}

