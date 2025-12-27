"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const sessionToken = localStorage.getItem("blogSessionToken");
    if (sessionToken) {
      // Verify session is still valid (server-side check)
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
          } else {
            localStorage.removeItem("blogSessionToken");
          }
        });
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // All credential validation happens on server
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
        setUsername("");
        setPassword("");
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
    setUsername("");
    setPassword("");
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
              autoComplete="username"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Login"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold">Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
        >
          Logout
        </button>
      </div>

      <div className="border border-gray-200 rounded-lg p-4 mb-6">
        <p className="text-gray-600">
          You are authenticated as <strong>{username || "Admin"}</strong>
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Link
          href="/about/edit"
          className="p-6 border border-gray-200 rounded-lg hover:border-gray-400 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Edit About Section</h2>
          <p className="text-gray-600">
            Update the about content displayed on the home page
          </p>
        </Link>

        <Link
          href="/resume/edit"
          className="p-6 border border-gray-200 rounded-lg hover:border-gray-400 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Edit Resume Link</h2>
          <p className="text-gray-600">
            Update the Google Drive link for your resume
          </p>
        </Link>

        <Link
          href="/blog/edit"
          className="p-6 border border-gray-200 rounded-lg hover:border-gray-400 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Edit Blog Posts</h2>
          <p className="text-gray-600">
            Manage and edit your blog posts
          </p>
        </Link>

        <Link
          href="/connect/edit"
          className="p-6 border border-gray-200 rounded-lg hover:border-gray-400 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Edit Social Links</h2>
          <p className="text-gray-600">
            Update your social media links
          </p>
        </Link>
      </div>
    </div>
  );
}

