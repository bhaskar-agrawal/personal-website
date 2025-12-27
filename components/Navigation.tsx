import Link from "next/link";

export default function Navigation() {
  return (
    <nav className="max-w-4xl mx-auto px-4 py-6 border-b border-gray-200">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-xl font-semibold hover:text-gray-600 transition">
          Your Name
        </Link>
        <div className="flex gap-6">
          <Link href="/" className="text-gray-600 hover:text-gray-900 transition">
            Home
          </Link>
          <Link href="/resume" className="text-gray-600 hover:text-gray-900 transition">
            Resume
          </Link>
          <Link href="/blog" className="text-gray-600 hover:text-gray-900 transition">
            Blog
          </Link>
        </div>
      </div>
    </nav>
  );
}

