import { notFound } from "next/navigation";
import Link from "next/link";
import { readFile } from "fs/promises";
import { join } from "path";
import type { BlogPost } from "@/data/blog";

interface BlogPostPageProps {
  params: {
    id: string;
  };
}

async function getBlogPost(id: string): Promise<BlogPost | null> {
  try {
    const filePath = join(process.cwd(), "data", "blog.json");
    const content = await readFile(filePath, "utf-8");
    const posts: BlogPost[] = JSON.parse(content);
    return posts.find((p) => p.id === id) || null;
  } catch (error) {
    return null;
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = await getBlogPost(params.id);

  if (!post) {
    notFound();
  }

  // Simple markdown-like rendering (you can enhance this later)
  const renderContent = (content: string) => {
    const lines = content.split("\n");
    const elements: JSX.Element[] = [];
    let currentParagraph: string[] = [];
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];

    lines.forEach((line, index) => {
      if (line.startsWith("```")) {
        if (inCodeBlock) {
          // End code block
          elements.push(
            <pre key={`code-${index}`} className="bg-gray-100 p-4 rounded overflow-x-auto my-4">
              <code>{codeBlockContent.join("\n")}</code>
            </pre>
          );
          codeBlockContent = [];
          inCodeBlock = false;
        } else {
          // Start code block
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
      } else if (line.startsWith("- ")) {
        if (currentParagraph.length > 0) {
          elements.push(
            <p key={`p-${index}`} className="mb-4">
              {currentParagraph.join(" ")}
            </p>
          );
          currentParagraph = [];
        }
        // Process inline formatting for list items
        let listContent = line.substring(2);
        listContent = listContent.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        listContent = listContent.replace(/\*(.*?)\*/g, "<em>$1</em>");
        listContent = listContent.replace(/`(.*?)`/g, "<code class='bg-gray-100 px-1 rounded'>$1</code>");
        elements.push(
          <li key={`li-${index}`} className="ml-6 mb-1 list-disc" dangerouslySetInnerHTML={{ __html: listContent }} />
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
        // Process inline formatting
        let processedLine = line;
        processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        processedLine = processedLine.replace(/\*(.*?)\*/g, "<em>$1</em>");
        processedLine = processedLine.replace(/`(.*?)`/g, "<code class='bg-gray-100 px-1 rounded'>$1</code>");
        currentParagraph.push(processedLine);
      }
    });

    if (currentParagraph.length > 0) {
      const finalParagraph = currentParagraph.join(" ");
      // Check if it contains HTML tags
      if (finalParagraph.includes("<")) {
        elements.push(
          <p key="p-final" className="mb-4" dangerouslySetInnerHTML={{ __html: finalParagraph }} />
        );
      } else {
        elements.push(
          <p key="p-final" className="mb-4">
            {finalParagraph}
          </p>
        );
      }
    }

    return elements;
  };

  return (
    <div className="space-y-6">
      <Link href="/blog" className="text-blue-600 hover:text-blue-800">
        ← Back to Blog
      </Link>

      <article className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold mb-2">{post.title}</h1>
          <p className="text-gray-500">
            {post.monthName} {post.year}
          </p>
        </div>

        <div className="prose max-w-none">
          {renderContent(post.content)}
        </div>
      </article>
    </div>
  );
}

