import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Just Start - AI-Powered PRD Generator",
  description: "Transform your app ideas into production-ready PRDs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
