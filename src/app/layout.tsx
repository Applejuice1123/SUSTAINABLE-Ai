import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans } from "next/font/google";
import Link from "next/link";
import { Menu } from "lucide-react";
import "./globals.css";

const ui = Instrument_Sans({
  variable: "--font-ui",
  subsets: ["latin"],
});

const figures = Geist_Mono({
  variable: "--font-figures",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sustainable AI · Inside an AI data center",
  description: "Explore an interactive 3D data center and see where AI's energy, water, carbon and e-waste come from.",
};

const LINKS = [
  ["/", "Data center"],
  ["/dashboard", "Dashboard"],
  ["/calculator", "Calculator"],
  ["/quickstart", "Quickstart"],
] as const;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${ui.variable} ${figures.variable} font-sans antialiased`}>
        <nav className="sticky top-0 z-50 flex h-14 w-full items-center justify-between border-b border-[var(--line)] bg-[var(--page)] px-4 sm:px-8">
          <Link href="/" className="dc-focus text-[17px] font-medium text-[var(--ink-1)]">
            AI Impact
          </Link>
          <div className="hidden items-center gap-6 text-[14px] sm:flex">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} className="dc-focus text-[var(--ink-2)] transition-colors duration-150 hover:text-[var(--ink-1)]">
                {label}
              </Link>
            ))}
          </div>
          <details className="relative sm:hidden">
            <summary className="dc-focus grid h-9 w-9 cursor-pointer list-none place-items-center rounded-[8px] text-[var(--ink-2)] hover:bg-[var(--raised)]">
              <Menu size={18} strokeWidth={1.5} />
              <span className="sr-only">Menu</span>
            </summary>
            <div className="absolute right-0 top-11 flex w-44 flex-col rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-1 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
              {LINKS.map(([href, label]) => (
                <Link key={href} href={href} className="rounded-[8px] px-3 py-2 text-[14px] text-[var(--ink-2)] hover:bg-[var(--raised)] hover:text-[var(--ink-1)]">
                  {label}
                </Link>
              ))}
            </div>
          </details>
        </nav>
        {children}
      </body>
    </html>
  );
}
