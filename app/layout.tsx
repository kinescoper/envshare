import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Header } from "./header";

import { Analytics } from "@components/analytics";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const title = "Share Environment Variables Securely";
const subtitle = "EnvShare";
const baseUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
const ogImage = new URL("/api/v1/og", baseUrl);
ogImage.searchParams.set("title", title);
ogImage.searchParams.set("subtitle", subtitle);

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "EnvShare",
  description: subtitle,
  keywords: ["envshare", "secure", "secrets", "share", "environment", "variables"],
  robots: "all",
  other: { title, language: "English", "revisit-after": "7 days" },
  openGraph: {
    type: "website",
    url: baseUrl,
    title,
    description: subtitle,
    images: [{ url: ogImage.toString(), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: subtitle,
    images: [ogImage.toString()],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="relative min-h-screen bg-black bg-gradient-to-tr from-zinc-900/50 to-zinc-700/30">
        {
          // Not everyone will want to host envshare on Vercel, so it makes sense to make this opt-in.
          process.env.ENABLE_VERCEL_ANALYTICS ? <Analytics /> : null
        }

        <Header />

        <main className=" min-h-[80vh] ">{children}</main>

        <footer className="bottom-0 border-t inset-2x-0 border-zinc-500/10">
          <div className="flex flex-col gap-1 px-6 py-12 mx-auto text-xs text-center text-zinc-700 max-w-7xl lg:px-8">
            <p>
              Built by{" "}
              <Link href="https://twitter.com/chronark_" className="font-semibold duration-150 hover:text-zinc-200">
                @chronark_
              </Link>
              and{" "}
              <Link
                href="https://github.com/chronark/envshare/graphs/contributors"
                className="underline duration-150 hover:text-zinc-200"
              >
                many others{" "}
              </Link>
            </p>
            <p>
              EnvShare is deployed on{" "}
              <Link target="_blank" href="https://vercel.com" className="underline duration-150 hover:text-zinc-200">
                Vercel
              </Link>{" "}
              and uses{" "}
              <Link target="_blank" href="https://upstash.com" className="underline duration-150 hover:text-zinc-200">
                Upstash
              </Link>{" "}
              for storing encrypted data.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
