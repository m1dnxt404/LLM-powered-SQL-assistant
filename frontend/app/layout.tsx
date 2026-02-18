import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LLM SQL Assistant",
  description: "Ask questions in plain English and get SQL results instantly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}
