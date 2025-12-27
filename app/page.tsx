import Link from "next/link";
import { aboutData, reloadAboutData } from "@/data/about";
import { socialLinks, reloadSocialLinks } from "@/data/social";

// Reload data on server-side to get latest from JSON
if (typeof window === "undefined") {
  reloadAboutData();
  reloadSocialLinks();
}

// Simple markdown-like rendering
function renderContent(content: string) {
  const lines = content.split("\n");
  const elements: JSX.Element[] = [];
  let currentParagraph: string[] = [];
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];

  lines.forEach((line, index) => {
    if (line.startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <pre key={`code-${index}`} className="bg-gray-100 p-4 rounded overflow-x-auto my-4">
            <code>{codeBlockContent.join("\n")}</code>
          </pre>
        );
        codeBlockContent = [];
        inCodeBlock = false;
      } else {
        if (currentParagraph.length > 0) {
          elements.push(
            <p key={`p-${index}`} className="mb-4">
              {currentParagraph.join(" ")}
            </p>
          );
          currentParagraph = [];
        }
        inCodeBlock = true;
      }
    } else if (inCodeBlock) {
      codeBlockContent.push(line);
    } else if (line.startsWith("# ")) {
      if (currentParagraph.length > 0) {
        elements.push(
          <p key={`p-${index}`} className="mb-4">
            {currentParagraph.join(" ")}
          </p>
        );
        currentParagraph = [];
      }
      elements.push(
        <h1 key={`h1-${index}`} className="text-3xl font-bold mb-4 mt-6">
          {line.substring(2)}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      if (currentParagraph.length > 0) {
        elements.push(
          <p key={`p-${index}`} className="mb-4">
            {currentParagraph.join(" ")}
          </p>
        );
        currentParagraph = [];
      }
      elements.push(
        <h2 key={`h2-${index}`} className="text-2xl font-semibold mb-3 mt-5">
          {line.substring(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      if (currentParagraph.length > 0) {
        elements.push(
          <p key={`p-${index}`} className="mb-4">
            {currentParagraph.join(" ")}
          </p>
        );
        currentParagraph = [];
      }
      elements.push(
        <h3 key={`h3-${index}`} className="text-xl font-semibold mb-2 mt-4">
          {line.substring(4)}
        </h3>
      );
    } else if (line.startsWith("- ")) {
      if (currentParagraph.length > 0) {
        elements.push(
          <p key={`p-${index}`} className="mb-4">
            {currentParagraph.join(" ")}
          </p>
        );
        currentParagraph = [];
      }
      elements.push(
        <li key={`li-${index}`} className="ml-6 mb-1 list-disc">
          {line.substring(2)}
        </li>
      );
    } else if (line.trim() === "") {
      if (currentParagraph.length > 0) {
        elements.push(
          <p key={`p-${index}`} className="mb-4">
            {currentParagraph.join(" ")}
          </p>
        );
        currentParagraph = [];
      }
    } else {
      let processedLine = line;
      processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      processedLine = processedLine.replace(/\*(.*?)\*/g, "<em>$1</em>");
      processedLine = processedLine.replace(/`(.*?)`/g, "<code class='bg-gray-100 px-1 rounded'>$1</code>");
      currentParagraph.push(processedLine);
    }
  });

  if (currentParagraph.length > 0) {
    elements.push(
      <p key="p-final" className="mb-4">
        {currentParagraph.join(" ")}
      </p>
    );
  }

  return elements.map((el, i) => {
    if (typeof el.props.children === "string" && el.props.children.includes("<")) {
      return (
        <p key={i} className="mb-4" dangerouslySetInnerHTML={{ __html: el.props.children }} />
      );
    }
    return el;
  });
}

export default function Home() {
  return (
    <div className="space-y-12">
      {/* About Section */}
      <div className="space-y-6">
        <div className="prose max-w-none">
          {renderContent(aboutData.content)}
        </div>
      </div>

      {/* Social Links */}
      {(socialLinks.instagram || socialLinks.linkedin || socialLinks.x || socialLinks.email) && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Connect</h2>
          <div className="flex flex-wrap gap-4">
            {socialLinks.instagram && (
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 border border-gray-200 rounded-lg hover:border-gray-400 transition"
              >
                Instagram
              </a>
            )}
            {socialLinks.linkedin && (
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 border border-gray-200 rounded-lg hover:border-gray-400 transition"
              >
                LinkedIn
              </a>
            )}
            {socialLinks.x && (
              <a
                href={socialLinks.x}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 border border-gray-200 rounded-lg hover:border-gray-400 transition"
              >
                X (Twitter)
              </a>
            )}
            {socialLinks.email && (
              <a
                href={`mailto:${socialLinks.email}`}
                className="px-4 py-2 border border-gray-200 rounded-lg hover:border-gray-400 transition"
              >
                Email
              </a>
            )}
          </div>
        </div>
      )}

      {/* Navigation Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Link
          href="/resume"
          className="p-6 border border-gray-200 rounded-lg hover:border-gray-400 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Resume</h2>
          <p className="text-gray-600">
            View my professional experience
          </p>
        </Link>

        <Link
          href="/blog"
          className="p-6 border border-gray-200 rounded-lg hover:border-gray-400 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Blog</h2>
          <p className="text-gray-600">
            Read my latest thoughts and updates
          </p>
        </Link>
      </div>

      {/* Admin Link */}
      <div className="pt-8 border-t border-gray-200">
        <Link
          href="/admin"
          className="text-sm text-gray-500 hover:text-gray-700 transition"
        >
          Admin Login →
        </Link>
      </div>
    </div>
  );
}

