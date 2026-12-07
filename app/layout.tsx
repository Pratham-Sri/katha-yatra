import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KathaYatra · Scripture library",
  description: "An illustrated offline learning library for Indian stories and scripture.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
