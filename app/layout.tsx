import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Personal Website",
  description: "Portfolio, Resume, and Blog",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 py-8 md:py-16">
          {children}
        </main>
      </body>
    </html>
  );
}

