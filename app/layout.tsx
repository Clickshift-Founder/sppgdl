import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SPPG Digital Secretariat — Internal Operations Hub",
  description: "Centralized operations hub for the School of Politics, Policy & Governance.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
