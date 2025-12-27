"use client";

import { useState, useEffect } from "react";
import { socialLinks } from "@/data/social";
import AuthForm from "@/components/AuthForm";

export default function ConnectEdit() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [instagram, setInstagram] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [x, setX] = useState("");
  const [email, setEmail] = useState("");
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
    setInstagram(socialLinks.instagram || "");
    setLinkedin(socialLinks.linkedin || "");
    setX(socialLinks.x || "");
    setEmail(socialLinks.email || "");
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
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage("");

    try {
      const response = await fetch("/api/connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("blogSessionToken")}`,
        },
        body: JSON.stringify({
          instagram: instagram.trim() || undefined,
          linkedin: linkedin.trim() || undefined,
          x: x.trim() || undefined,
          email: email.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSaveMessage("Social links saved successfully! Refresh the connect page to see changes.");
      } else {
        setSaveMessage(data.error || "Failed to save social links");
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
        <h1 className="text-3xl font-bold mb-6">Edit Social Links</h1>
        <AuthForm onLogin={handleLogin} loading={loading} error={error} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Edit Social Links</h1>
        <div className="flex gap-4">
          <a
            href="/"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            View Home Page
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
          Update your social media links below. Leave fields empty to hide them.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Instagram URL</label>
          <input
            type="url"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="https://instagram.com/yourusername"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">LinkedIn URL</label>
          <input
            type="url"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="https://linkedin.com/in/yourusername"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">X (Twitter) URL</label>
          <input
            type="url"
            value={x}
            onChange={(e) => setX(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="https://x.com/yourusername"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="your.email@example.com"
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

