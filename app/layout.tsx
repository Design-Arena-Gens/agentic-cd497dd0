import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Session Attendance Manager",
  description:
    "Manage NGO sessions, volunteers, and attendance with a modern dashboard."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
