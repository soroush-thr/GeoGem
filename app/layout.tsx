import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoGem - Find Hidden Local Gems",
  description: "Discover highly-rated local businesses beyond Google Maps' limitations",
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

