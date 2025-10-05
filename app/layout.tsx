import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bug Tracker - Tuple Space",
  description: "Distributed bug tracking system using tuple spaces",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
