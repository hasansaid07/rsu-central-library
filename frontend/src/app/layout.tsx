import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Red Sea University — Central Library Management System",
  description: "Academic Library & Research Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
