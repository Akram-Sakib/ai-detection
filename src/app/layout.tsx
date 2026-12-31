import "@shared/styles/globals.css";

import { SiteFooter } from "@shared/components/layout/site-footer";
import { SiteHeader } from "@shared/components/layout/site-header";
import { site } from "@shared/constants/site";
import { Providers } from "@shared/providers/providers";
import { type Metadata } from "next";
import { Newsreader, Schibsted_Grotesk } from "next/font/google";
import { type ReactNode } from "react";

const ui = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-ui" });
const reading = Newsreader({ subsets: ["latin"], variable: "--font-reading" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    siteName: site.name,
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${ui.variable} ${reading.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col font-sans">
        <Providers>
          <SiteHeader />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
