"use client";

import { useState, useEffect } from "react";
import { blogPosts } from "@/data/blog";
import type { BlogPost } from "@/data/blog";
import AuthForm from "@/components/AuthForm";

export default function BlogEdit() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const sessionToken = localStorage.getItem("blogSessionToken");
    if (sessionToken) {
      fetch("/api/auth/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionToken }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.valid) {
            setIsAuthenticated(true);
            loadPosts();
          } else {
            localStorage.removeItem("blogSessionToken");
          }
        });
    }
  }, []);

  const loadPosts = async () => {
    try {
      const response = await fetch("/api/blog");
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || blogPosts);
      } else {
        setPosts(blogPosts);
      }
    } catch (err) {
      setPosts(blogPosts);
    }
  };

  const handleLogin = async (username: string, password: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem("blogSessionToken", data.sessionToken);
        setIsAuthenticated(true);
        loadPosts();
      } else {
        setError(data.error || "Authentication failed");
      }
    } catch (err) {
      setError("Failed to authenticate. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("blogSessionToken");
    setIsAuthenticated(false);
    resetForm();
  };

  const resetForm = () => {
    setTitle("");
    setExcerpt("");
    setContent("");
    setDate("");
    setEditingPost(null);
    setIsCreating(false);
    setSaveMessage("");
  };

  const handleCreateNew = () => {
    resetForm();
    setIsCreating(true);
    const today = new Date().toISOString().split("T")[0];
    setDate(today);
  };

  const handleEdit = (post: BlogPost) => {
    setTitle(post.title);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setDate(post.date);
    setEditingPost(post);
    setIsCreating(false);
    setSaveMessage("");
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) {
      return;
    }

    try {
      const response = await fetch("/api/blog", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("blogSessionToken")}`,
        },
        body: JSON.stringify({ id: postId }),
      });

      const data = await response.json();

      if (response.ok) {
        setSaveMessage("Post deleted successfully!");
        loadPosts();
        resetForm();
      } else {
        setSaveMessage(data.error || "Failed to delete post");
      }
    } catch (err) {
      setSaveMessage("Failed to delete. Please try again.");
    }
  };

  const handleSave = async () => {
    if (!title || !excerpt || !content || !date) {
      setSaveMessage("Please fill in all fields");
      return;
    }

    const dateObj = new Date(date);
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const monthName = monthNames[month - 1];

    const postData = {
      id: editingPost?.id || `post-${Date.now()}`,
      title,
      excerpt,
      content,
      date,
      year,
      month,
      monthName,
    };

    try {
      const url = editingPost ? "/api/blog" : "/api/blog";
      const method = editingPost ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("blogSessionToken")}`,
        },
        body: JSON.stringify(postData),
      });

      const data = await response.json();

      if (response.ok) {
        setSaveMessage(editingPost ? "Post updated successfully!" : "Post created successfully!");
        loadPosts();
        setTimeout(() => {
          resetForm();
        }, 2000);
      } else {
        setSaveMessage(data.error || "Failed to save post");
      }
    } catch (err) {
      setSaveMessage("Failed to save. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <h1 className="text-3xl font-bold mb-6">Blog Editor</h1>
        <AuthForm onLogin={handleLogin} loading={loading} error={error} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Blog Editor</h1>
        <div className="flex gap-4">
          <a
            href="/blog"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            View Blog
          </a>
          <a
            href="/admin"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Admin Dashboard
          </a>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4">
        <p className="text-gray-600 mb-4">
          You are authenticated as <strong>Admin</strong>
        </p>
        <p className="text-sm text-gray-500">
          Write your blog posts in markdown format. Use # for headings, ## for subheadings, - for lists, **bold**, *italic*, etc.
        </p>
      </div>

      {!isCreating && !editingPost && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Blog Posts</h2>
            <button
              onClick={handleCreateNew}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
            >
              + Create New Post
            </button>
          </div>

          <div className="space-y-2">
            {posts.length === 0 ? (
              <p className="text-gray-600">No blog posts yet. Create your first one!</p>
            ) : (
              posts
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((post) => (
                  <div
                    key={post.id}
                    className="p-4 border border-gray-200 rounded-lg flex justify-between items-start"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{post.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{post.excerpt}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {post.monthName} {post.year}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEdit(post)}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {(isCreating || editingPost) && (
        <div className="space-y-6 border border-gray-200 rounded-lg p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              {editingPost ? "Edit Post" : "Create New Post"}
            </h2>
            <button
              onClick={resetForm}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Enter blog post title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Excerpt *</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                rows={2}
                placeholder="Brief description that appears in the blog list"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Date *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Content (Markdown) *</label>
              <div className="mb-2 text-xs text-gray-500">
                Use markdown: # Heading, ## Subheading, **bold**, *italic*, - list item
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-96 px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                placeholder={`# Your Blog Post Title

## Introduction

Write your content here using markdown formatting.

- Point 1
- Point 2
- Point 3

**Bold text** and *italic text*

\`\`\`
Code blocks
\`\`\``}
              />
            </div>

            {saveMessage && (
              <div
                className={`p-4 rounded-lg ${
                  saveMessage.includes("successfully")
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {saveMessage}
              </div>
            )}

            <button
              onClick={handleSave}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
            >
              {editingPost ? "Update Post" : "Create Post"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
