import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resource Drop",
  description: "Share useful links with your team",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ minHeight: '100vh', backgroundColor: '#0a0a0f' }}>{children}</body>
    </html>
  );
}
