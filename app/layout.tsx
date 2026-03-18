import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SPPG Digital Library — Internal Resource Hub",
  description:
    "Centralized resource hub for the School of Politics, Policy & Governance. Access documents, Zoom links, recordings, and department resources.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
