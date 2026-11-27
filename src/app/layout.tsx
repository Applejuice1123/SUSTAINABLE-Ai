import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sustainable AI · Inside an AI data center",
  description: "Explore an interactive 3D data center and see where AI's energy, water, carbon and e-waste come from.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <nav className="w-full h-14 bg-white/90 backdrop-blur border-b border-stone-200 px-4 sm:px-6 gap-4 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <Link href="/" className="shrink-0 whitespace-nowrap font-bold text-lg tracking-tight bg-gradient-to-r from-blue-600 via-green-500 to-cyan-500 text-transparent bg-clip-text">AI Impact</Link>
          </div>
          <div className="flex gap-4 sm:gap-6 overflow-x-auto whitespace-nowrap text-sm sm:text-base font-medium">
            <Link href="/" className="hover:text-blue-600 transition-colors">Data Center</Link>
            <Link href="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link>
            <Link href="/calculator" className="hover:text-blue-600 transition-colors">Calculator</Link>
            <Link href="/quickstart" className="hover:text-blue-600 transition-colors">Quickstart</Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
