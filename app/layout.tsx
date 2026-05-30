import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Patient Billing Manager",
  description: "Track patient records, bills, and payouts efficiently",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
