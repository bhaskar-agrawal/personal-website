"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { aboutData } from "@/data/about";
import AuthForm from "@/components/AuthForm";

export default function AboutEdit() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [content, setContent] = useState(aboutData.content);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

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
          } else {
            localStorage.removeItem("blogSessionToken");
          }
        });
    }
    setContent(aboutData.content);
  }, []);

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

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage("");

    try {
      const response = await fetch("/api/about", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("blogSessionToken")}`,
        },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();

      if (response.ok) {
        setSaveMessage("Content saved successfully! Refresh the about page to see changes.");
        // Update local state
        aboutData.content = content;
        aboutData.lastUpdated = new Date().toISOString();
      } else {
        setSaveMessage(data.error || "Failed to save content");
      }
    } catch (err) {
      setSaveMessage("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <h1 className="text-3xl font-bold mb-6">Edit About Section</h1>
        <AuthForm onLogin={handleLogin} loading={loading} error={error} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Edit About Section</h1>
        <div className="flex gap-4">
          <a
            href="/"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            View Home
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
        <p className="text-sm text-gray-500 mb-4">
          Edit the content below. You can use markdown formatting (headers, bold, italic, lists, etc.)
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-96 px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm"
            placeholder="Enter your about content here..."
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
          disabled={saving}
          className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

