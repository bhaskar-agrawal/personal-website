"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  getAvailableYears,
  getAvailableMonths,
  getBlogPostsByYear,
  getBlogPostsByYearAndMonth,
} from "@/data/blog";
import type { BlogPost } from "@/data/blog";

export default function Blog() {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load blog posts from API
    fetch("/api/blog")
      .then((res) => {
        if (!res.ok) {
          console.error("Failed to fetch blog posts:", res.status);
          return { posts: [] };
        }
        return res.json();
      })
      .then((data) => {
        if (data.posts) {
          setBlogPosts(data.posts);
        } else {
          setBlogPosts([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading blog posts:", err);
        setBlogPosts([]);
        setLoading(false);
      });
  }, []);

  // Calculate years and months from loaded posts
  const years = blogPosts.length > 0 
    ? Array.from(new Set(blogPosts.map(post => post.year))).sort((a, b) => b - a)
    : [];
  
  const months = selectedYear && blogPosts.length > 0
    ? (() => {
        const monthData = blogPosts
          .filter(post => post.year === selectedYear)
          .map(post => ({ month: post.month, monthName: post.monthName }));
        const uniqueMonths = Array.from(
          new Map(monthData.map(m => [m.month, m])).values()
        );
        return uniqueMonths.sort((a, b) => b.month - a.month);
      })()
    : [];

  let displayedPosts = [...blogPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (selectedYear && selectedMonth) {
    displayedPosts = blogPosts
      .filter(post => post.year === selectedYear && post.month === selectedMonth)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } else if (selectedYear) {
    displayedPosts = blogPosts
      .filter(post => post.year === selectedYear)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <h1 className="text-4xl font-bold">Blog</h1>
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  const handleYearClick = (year: number) => {
    if (selectedYear === year) {
      setSelectedYear(null);
      setSelectedMonth(null);
    } else {
      setSelectedYear(year);
      setSelectedMonth(null);
    }
  };

  const handleMonthClick = (month: number) => {
    if (selectedMonth === month) {
      setSelectedMonth(null);
    } else {
      setSelectedMonth(month);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold mb-2">Blog</h1>
          <p className="text-gray-600">
            Random thoughts, experiences, and updates organized by year and month.
          </p>
        </div>
        <Link
          href="/blog/edit"
          className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition text-sm"
        >
          Edit Posts
        </Link>
      </div>

      <div className="flex flex-wrap gap-4 items-center">
        <span className="text-gray-600 font-medium">Filter by:</span>
        <div className="flex flex-wrap gap-2">
          {years.map((year) => (
            <button
              key={year}
              onClick={() => handleYearClick(year)}
              className={`px-4 py-2 rounded transition ${
                selectedYear === year
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {selectedYear && months.length > 0 && (
        <div className="flex flex-wrap gap-4 items-center">
          <span className="text-gray-600 font-medium">Month:</span>
          <div className="flex flex-wrap gap-2">
            {months.map(({ month, monthName }) => (
              <button
                key={month}
                onClick={() => handleMonthClick(month)}
                className={`px-4 py-2 rounded transition ${
                  selectedMonth === month
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {monthName}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6 pt-4">
        {displayedPosts.length === 0 ? (
          <div className="border border-gray-200 rounded-lg p-8 text-center">
            <p className="text-gray-600 mb-2">No blog posts yet.</p>
            <p className="text-sm text-gray-500">
              {blogPosts.length === 0 
                ? "Create your first blog post by going to /blog/edit and logging in."
                : "No posts found for the selected filters."}
            </p>
          </div>
        ) : (
          displayedPosts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.id}`}
              className="block p-6 border border-gray-200 rounded-lg hover:border-gray-400 transition"
            >
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-semibold">{post.title}</h2>
                <span className="text-gray-500 text-sm whitespace-nowrap ml-4">
                  {post.monthName} {post.year}
                </span>
              </div>
              <p className="text-gray-600">{post.excerpt}</p>
              <span className="text-blue-600 mt-2 inline-block">
                Read more →
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

